"use server";

import { archiveItemQuery, blackOutItemQuery, createItemQuery, getCurrentAvailabilityQuery, getGroupsItemIsSharedWithQuery, getItemByIdQuery, getMyItemsQuery, getNextReservationQuery, getReservedDaysQuery, getVisibleItemsQuery, removePhotoFromItemQuery, reserveItemQuery, setItemVisibilityQuery, unarchiveItemQuery, updateItemQuery } from "@/lib/queries/items";
import { ActionResult, toActionError, ValidationError } from "@/lib/errors";
import { isItemPhotoForUser } from "@/lib/item-photos";
import { requireUser } from "@/lib/session";
import { createItemSchema, ReserveInput, ReserveResult, updateItemSchema } from "@/lib/validation/items";
import { idSchema, idsSchema, itemFilters, itemFiltersSchema } from "@/lib/validation/schemas";
import { revalidatePath } from "next/cache";
import z from "zod";

function validateItemPhotoOwner(photoIds: string[], userId: string) {
  if (photoIds.some((id) => !isItemPhotoForUser(id, userId))) {
    throw new ValidationError({ photoPublicIds: ["Upload the photos from your account."] }, "Invalid item photos");
  }
}

export async function getItemById(itemId: number) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  return await getItemByIdQuery(user.id, id)
}

export async function getMyItems(filters: itemFilters={}) {
  const user = await requireUser();
  const parsed = itemFiltersSchema.parse(filters);
  return await getMyItemsQuery(user.id, parsed);
}

export async function getVisibleItems(groupId: number, filters: itemFilters={}) {
  const id = idSchema.parse(groupId);
  const parsed = itemFiltersSchema.parse(filters);
  const user = await requireUser();
  return await getVisibleItemsQuery(user.id, id, parsed);
}

export async function createItem(formData: FormData): Promise<ActionResult<{ id: number }>> {
  try {
    const user = await requireUser();
    const parsed = createItemSchema.safeParse({
      ...Object.fromEntries(formData),
      photoPublicIds: formData.getAll("photoPublicIds")
    });
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    validateItemPhotoOwner(parsed.data.photoPublicIds, user.id);
    const item = await createItemQuery(user.id, parsed.data);
    return { ok: true, data: { id: item.id } };
  } catch (error) {
    return toActionError(error);
  }
}

export async function updateItem(itemId: number, formData: FormData) {
  const user = await requireUser();

  const parsed = updateItemSchema.safeParse({
    ...Object.fromEntries(formData),
    photoPublicIds: formData.has("photoPublicIds") ? formData.getAll("photoPublicIds") : undefined,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  if (parsed.data.photoPublicIds) validateItemPhotoOwner(parsed.data.photoPublicIds, user.id);

  return await updateItemQuery(user.id, itemId, parsed.data, parsed.data.expectedUpdatedAt);
}

export async function setItemVisibility(itemId: number, formData: FormData): Promise<ActionResult> {
 try {
  const id = idSchema.parse(itemId);
  const user = await requireUser();

  const formIds = formData.getAll("groupIds").map(Number);
  const groupIds = formIds.length === 0 ? [] : idsSchema.parse(formIds);
  if (groupIds.some((id) => !Number.isInteger(id))) {
    throw new Error("Invalid group selection");
  }
  await setItemVisibilityQuery(user.id, id, groupIds);
  revalidatePath(`/items/${id}`);
  revalidatePath("/items");
  return { ok: true, data: undefined };
 } catch (error) {
  return toActionError(error);
 }
}

export async function getGroupsItemIsSharedWith(itemId: number) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  return await getGroupsItemIsSharedWithQuery(user.id, id);
}

export async function archiveItem(itemId: number): Promise<ActionResult> {
 try {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  await archiveItemQuery(user.id, id);
  return { ok: true, data: undefined };
 } catch (error) {
  return toActionError(error);
 }
}

export async function unArchiveItem(itemId: number): Promise<ActionResult> {
 try {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  await unarchiveItemQuery(user.id, id);
  return { ok: true, data: undefined };
 } catch (error) {
  return toActionError(error);
 }
}

export async function reserveItem(input: unknown): Promise<ReserveResult> {
  const user = await requireUser();
  const parsed = ReserveInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "INVALID_INPUT" }
  const item = await getItemById(Number(parsed.data?.itemId));
  const isOwner = item?.ownerId === user.id;
  if (isOwner) {
    return await blackOutItemQuery(user.id, parsed.data);
  } else {
    return await reserveItemQuery(user.id, parsed.data);
  }
}

export async function getReservedDays(itemId: number) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  return await getReservedDaysQuery(id, user.id);
}

export async function getCurrentAvailability(itemId: number) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  return await getCurrentAvailabilityQuery(user.id, id);
}

export async function getNextReservation(itemId: number) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  return await getNextReservationQuery(user.id, id);
}

export async function removePhotoFromItem(itemId: number, publicId: string) {
  const id = idSchema.parse(itemId);
  const user = await requireUser();
  const pid = z.string().min(1).parse(publicId);
  await removePhotoFromItemQuery(user.id, id, pid);
  revalidatePath(`/items/${id}`);
}
