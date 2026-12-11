import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { ConflictError, ForbiddenError, NotFoundError } from "../errors";
import { isItemPhotoForUser } from "../item-photos";
import { prisma, requireItemOwner, requireMember, requireVisibleItem, visibleToUser } from "../prisma";
import { CreateItemInput, ReserveInput, ReserveResult, UpdateItemInput } from "../validation/items";
import { z } from "zod";
import { informOnwerOfNewReservation } from "../notify";
import { itemFilters } from "../validation/schemas";

export async function getItemByIdQuery(userId: string, itemId: number) {
  return prisma.item.findFirst({
    where: { id: itemId, ...visibleToUser(userId) }
  });
}

export async function getMyItemsQuery(userId: string, filters: itemFilters={}) {
  const search = filters.q
  ? {
    OR: [
      { name: { contains: filters.q, mode: "insensitive" as const }},
      { category: { contains: filters.q, mode: "insensitive" as const }}
    ],
  } : null;
  
  return prisma.item.findMany({
    where: { 
      ownerId: userId,
      ...(search ?? {})
    }
  });
}

export async function getVisibleItemsQuery(userId: string, groupId: number, filters: itemFilters={}) {
  const membership = await requireMember(userId, groupId);
  if(!membership) throw new Error("No group membership found");

  const search = filters.q
  ? {
    OR: [
      { name: { contains: filters.q, mode: "insensitive" as const }},
      { category: { contains: filters.q, mode: "insensitive" as const }}
    ],
  } : null;

  return prisma.item.findMany({
    where: {
      isArchived: false,
      AND: [
        visibleToUser(userId),
        ...(groupId ? [{
          itemVisibilities: { some: { groupId } } 
        }]: []),
        ...(search ? [search] : [])
      ],
    },
    include: { itemVisibilities: { select: { groupId: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getMyItems(userId: string) {
  return prisma.item.findMany({
    where: { 
      ownerId: userId
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function createItemQuery(userId: string, data: CreateItemInput) {
  const item = await prisma.item.create({
    data: {
      ownerId: userId,
      name: data.name,
      description: data.description,
      conditionNotes: data.conditionNotes,
      replacementValue: data.replacementValue,
      category: data.category,
      imagePublicIds: data.photoPublicIds
    }
  });
  return item;
}

export async function updateItemQuery(userId: string, itemId: number, data: UpdateItemInput, expectedUpdatedAt: Date) {
  const { count } = await prisma.item.updateMany({
    where: { id: itemId, ownerId: userId, updatedAt: expectedUpdatedAt },
   data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.conditionNotes !== undefined && { conditionNotes: data.conditionNotes }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.replacementValue !== undefined && { replacementValue: data.replacementValue }),
      ...(data.photoPublicIds !== undefined && { imagePublicIds: data.photoPublicIds }),
    },
  });
  if (count === 0) throw new NotFoundError();
  return getItemByIdQuery(userId, itemId);
}

export async function setItemVisibilityQuery(userId: string, itemId: number, groupIds: number[]) {
  const wanted = [...new Set(groupIds)];
  await prisma.$transaction(async (tx) => {
    const item = await tx.item.findFirst({ where: { id: itemId, ownerId: userId } });
    if (!item) throw new NotFoundError();

    const memberships = await tx.membership.count({
      where: { userId, groupId: { in: wanted } },
    });
    if (memberships !== wanted.length) throw new ForbiddenError();

    await tx.itemVisibility.deleteMany({
      where: wanted.length > 0
        ? { itemId, groupId: { notIn: wanted } }
        : { itemId },
    });
    if (wanted.length > 0) {
      await tx.itemVisibility.createMany({
        data: wanted.map((groupId) => ({ itemId, groupId })),
        skipDuplicates: true
      });
    }
  });
}

export async function getGroupsItemIsSharedWithQuery(userId: string, itemId: number) {
  await requireItemOwner(userId, itemId)
  const sharedGroups = await prisma.itemVisibility.findMany({
    where: { itemId: itemId },
    select: { groupId: true }
  });
  return sharedGroups.map((group) => group.groupId);
}

export async function archiveItemQuery(userId: string, itemId: number) {
  return await prisma.item.update({
    where: { id: itemId, ownerId: userId },
    data: {
      isArchived: true,
      archivedAt: new Date()
    } 
  });
}

export async function unarchiveItemQuery(userId: string, itemId: number) {
  return await prisma.item.update({
    where: { id: itemId, ownerId: userId, isArchived: true },
    data: {
      isArchived: false,
      archivedAt: null
    } 
  });
}

export async function reserveItemQuery(borrowerId: string, { itemId, startDate, endDate }: z.infer<typeof ReserveInput>): Promise<ReserveResult> {
  const item = await prisma.item.findFirst({
    where: {
      id: itemId,
      itemVisibilities: { some: { group: { memberships: { some: { userId: borrowerId } } } } }
    }
  });
  if (!item) return { ok: false, error: "NOT_FOUND" }
  if (item.ownerId === borrowerId) return { ok: false, error: "OWN_ITEM" }

  if (item.maxLoan) {
    const days = (endDate.getTime() - startDate.getTime()) / 86_400_000;
    if (days > item.maxLoan) return { ok: false, error: "TOO_LONG" }
  }

  try {
    const reservation = await prisma.reservation.create({
      data: { itemId, borrowerId, startDate, endDate },
    });
    await informOnwerOfNewReservation(item.ownerId, reservation.id);
    return { ok: true, reservation }
  } catch (e) {
    if (e instanceof Error && e.message.includes("23P01")) {
      return { ok: false, error: "ALREADY_BOOKED" };
    } 
    throw e;
  }
}

export async function blackOutItemQuery(ownerId: string, { itemId, startDate, endDate }: z.infer<typeof ReserveInput>): Promise<ReserveResult> {
  const item = await prisma.item.findFirst({
    where: {
      id: itemId,
      ownerId: ownerId
    }
  });
  if (!item) return { ok: false, error: "NOT_FOUND" }
  if (item.ownerId !== ownerId) return { ok: false, error: "NOT_OWNER" }

  try {
    const reservation = await prisma.reservation.create({
      data: { 
        itemId, 
        borrowerId: ownerId, 
        startDate, 
        endDate,
        status: "OWNER_BLACKED_OUT" 
      },
    });
    return { ok: true, reservation }
  } catch (e) {
    if (e instanceof Error && e.message.includes("23P01")) {
      return { ok: false, error: "ALREADY_BOOKED" };
    } 
    throw e;
  }
}

export async function getReservedDaysQuery(itemId: number, userId: string) {
  const item = await getItemByIdQuery(userId, itemId);
  if (!item) return [];
  
  return await prisma.reservation.findMany({
    where: {
      itemId: itemId,
      status: { in: ["PENDING", "APPROVED", "PICKED_UP"] },
      endDate: { gt: new Date() },
    },
    select: { startDate: true, endDate: true },
    orderBy: { startDate: "asc" },
  });
}

export async function getCurrentAvailabilityQuery(userId: string, itemId: number) {
  await requireVisibleItem(userId, itemId);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  
  return await prisma.reservation.findFirst({
    where: {
      startDate: {
        lt: startOfTomorrow,
      },
      endDate: {
        gte: startOfToday,
      },
      itemId: itemId
    }
  });
}

export async function getNextReservationQuery(userId: string, itemId: number) {
  await requireVisibleItem(userId, itemId);
  const now = new Date();

  const reservation = await prisma.reservation.findFirst({
    where: {
      itemId: itemId,
      endDate: {
        gt: now,
      },
    },
    orderBy: {
      startDate: "asc",
    },
  });
  return `${reservation?.startDate.toLocaleDateString()} to ${reservation?.endDate.toLocaleDateString()}`;
}

export async function removePhotoFromItemQuery(userId: string, itemId: number, publicId: string) {
  const item = await requireItemOwner(userId, itemId);
  if (!item.imagePublicIds.includes(publicId)) throw new NotFoundError("Photo not found");

  const { count } = await prisma.item.updateMany({
    where: { id: itemId, ownerId: userId, imagePublicIds: { equals: item.imagePublicIds } },
    data: { imagePublicIds: item.imagePublicIds.filter((id) => id !== publicId) },
  });
  if (count === 0) throw new ConflictError();

  if (isItemPhotoForUser(publicId, userId)) {
    const reference = await prisma.item.findFirst({
      where: { imagePublicIds: { has: publicId } },
      select: { id: true },
    });
    if (!reference) await cloudinary.uploader.destroy(publicId, { invalidate: true });
  }
}
