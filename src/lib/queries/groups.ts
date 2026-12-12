import "server-only";
import { prisma, requireAdmin, requireMember } from "../prisma";
import { createNotifications, dispatchPending } from "../notify";
import { randomInt } from 'crypto';

export async function getMyGroupsQuery(userId: string) {
  const memberships = await prisma.membership.findMany({
    where: { userId: userId },
    include: {
      group: {
        select: {
          id: true,
          name: true,
          description: true,
          createdAt: true
        }
    }},
    orderBy: { joinedAt: "desc" }
  });
 return memberships.map((m) => ({
  ...m.group,
  joinedAt: m.joinedAt,
  role: m.role
 }));
}

export async function getGroupByIdQuery(userId: string, groupId: number) {
  const membership = await requireMember(userId, groupId);
  const isAdmin = membership.role === "ADMIN";
  const group = await prisma.group.findFirst({
    where: { id: groupId },
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true,
      joinCode: isAdmin
    }
  });
  return group;
}

export async function getMembership(userId: string, groupId: number) {
  return await prisma.membership.findFirst({
    where: { userId: userId, groupId: groupId }
  });
}

export async function leaveGroupQuery(userId: string, groupId: number) {
  await prisma.$transaction(async (tx) => {
    await tx.itemVisibility.deleteMany({
      where: { groupId, item: { ownerId: userId }},
    });
    await tx.membership.delete({
      where: { userId_groupId: { userId, groupId } },
    });
  });
}

export async function canRemoveOwnerFromGroup(groupId: number) {
  const admins = await prisma.membership.findMany({
    where: { groupId: groupId, role: "ADMIN" }
  });
  if (admins.length > 1) return true;
  else {
    return false;
  }
}

export async function createGroupQuery(userId: string, name: string, description?: string | null) {
  return await prisma.$transaction(async (tx) => {
    const g = await tx.group.create({ data: { name, description, joinCode: generateJoinCode() } });
    await tx.membership.create({ data: { role: "ADMIN", groupId: g.id, userId } });
    return g;
  });
}

export async function joinGroupByCode(userId: string, code: number) {
  let requestCreated = false;
  await prisma.$transaction(async (tx) => {
    const group = await tx.group.findFirst({ where: { joinCode: code } });
    if (!group) throw new Error("Join code doesn't link to a group");

    const isMember = await tx.membership.findFirst({ where: { groupId: group.id, userId } });
    if (isMember) return;

    const existingRequest = await tx.joinGroup.findFirst({ where: { groupId: group.id, userId } });
    if (existingRequest?.status === "PENDING" || existingRequest?.status === "APPROVED") return;

    const request = existingRequest
      ? await tx.joinGroup.update({
          where: { userId_groupId: { userId, groupId: group.id } },
          data: { status: "PENDING" },
        })
      : await tx.joinGroup.create({ data: { groupId: group.id, userId } });
    const requester = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true } });
    const admins = await tx.membership.findMany({
      where: { groupId: group.id, role: "ADMIN" },
      select: { userId: true },
    });

    await createNotifications(tx, admins.map((admin) => ({
      recipientId: admin.userId,
      type: "GROUP_JOIN_REQUESTED" as const,
      payload: { groupId: group.id, groupName: group.name, requester: requester.name },
      idempotencyKey: `group-join-request:${request.id}:${admin.userId}:${Date.now()}`,
    })));
    requestCreated = true;
  });
  if (requestCreated) await dispatchPending();
}

export async function acceptJoinRequestQuery(userId: string, requesterId: string, groupId: number) {
  await requireAdmin(userId, groupId);
  await prisma.$transaction(async (tx) => {
    const request = await tx.joinGroup.update({
      where: {
        userId_groupId: {
          userId: requesterId,
          groupId: groupId
        },
      },
      data: { status: "APPROVED" },
      include: { group: true },
    });
    await tx.membership.create({
      data: {
        userId: requesterId,
        groupId: groupId
      }
    });
    await createNotifications(tx, [{
      recipientId: requesterId,
      type: "GROUP_JOIN_APPROVED",
      payload: { groupId, groupName: request.group.name },
      idempotencyKey: `group-join-approved:${request.id}`,
    }]);
  });
  await dispatchPending();
}

export async function denyJoinRequestQuery(userId: string, requesterId: string, groupId: number) {
  await requireAdmin(userId, groupId);
  const request = await prisma.$transaction(async (tx) => {
    const request = await tx.joinGroup.update({
      where: { userId_groupId: { userId: requesterId, groupId } },
      data: { status: "REJECTED" },
      include: { group: true },
    });
    await createNotifications(tx, [{
      recipientId: requesterId,
      type: "GROUP_JOIN_DENIED",
      payload: { groupId, groupName: request.group.name },
      idempotencyKey: `group-join-denied:${request.id}:${Date.now()}`,
    }]);
    return request;
  });
  await dispatchPending();
  return request;
}

export async function getGroupMemberCountQuery(userId: string, groupId: number) {
  await requireMember(userId, groupId);
  return await prisma.membership.count({
    where: { groupId: groupId }
  });
}

export async function getGroupMemberQuery(groupId: number, userId: string) {
  await requireMember(userId, groupId);
  const memberships =  await prisma.membership.findMany({
    where: { groupId: groupId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
    } }
  });
  return memberships;
}

export async function getApprovalsQuery(userId: string, groupId: number) {
  await requireAdmin(userId, groupId);
  return await prisma.joinGroup.findMany({
    where: { groupId: groupId, status: "PENDING" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
    }}
  });
}

export async function removeMemberQuery(userId: string, removalId: string, groupId: number) {
  await requireAdmin(userId, groupId);
  return await prisma.membership.delete({
    where: {
      userId_groupId: {
        userId: removalId,
        groupId: groupId
      }
    }
  })
}

export async function editGroupQuery(userId: string, groupId: number, name: string, description?: string | null) {
  await requireAdmin(userId, groupId);
  return await prisma.group.update({ 
    where: {
      id: groupId
    },
    data: { 
      name, description } 
  });
}

function generateJoinCode() {
  const code = randomInt(10000000, 100000000)
  return code;
}
