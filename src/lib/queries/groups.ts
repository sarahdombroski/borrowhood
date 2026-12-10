import "server-only";
import { prisma, requireMember } from "../prisma";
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

export async function createGroupQuery(userId: string, name: string, description?: string) {
  return await prisma.$transaction(async (tx) => {
    const g = await tx.group.create({ data: { name, description, joinCode: generateJoinCode() } });
    await tx.membership.create({ data: { role: "ADMIN", groupId: g.id, userId } });
    return g;
  });
}

export async function joinGroupByCode(userId: string, code: number) {
  const group = await prisma.group.findFirst({
    where: { joinCode: code }
  });
  if (!group) throw new Error("Join code doesn't link to a group");
  
  const isMember = await prisma.membership.findFirst({
    where: {groupId: group.id, userId: userId}
  })
  if (isMember) {
    console.log("You're already a member here.")
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.membership.create({ 
      data: { 
        role: "MEMBER", 
        groupId: Number(group.id), 
        userId: userId
    }})
  });
  return group.id;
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

function generateJoinCode() {
  const code = randomInt(10000000, 100000000)
  return code;
}