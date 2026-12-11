"use server";

import { ActionResult, toActionError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { acceptJoinRequestQuery, canRemoveOwnerFromGroup, createGroupQuery, denyJoinRequestQuery, editGroupQuery, getApprovalsQuery, getGroupByIdQuery, getGroupMemberCountQuery, getGroupMemberQuery, getMyGroupsQuery, joinGroupByCode, leaveGroupQuery, removeMemberQuery } from "@/lib/queries/groups";
import { requireUser } from "@/lib/session";
import { descriptionSchema, idSchema, joinCodeSchema, nameSchema } from "@/lib/validation/schemas";
import { redirect } from "next/navigation";

export async function createGroup(formData: FormData): Promise<ActionResult<{ id: number }>> {
  try {
    const user = await requireUser();
    const parsedName = nameSchema.safeParse(formData.get("name"));
    const parsedDesc = descriptionSchema.safeParse(formData.get("description"));

    if (!parsedName.success) {
      return toActionError(parsedName.error);
    } else if (!parsedDesc.success) {
      return toActionError(parsedDesc.error);
    }
    const group = await createGroupQuery(user.id, parsedName.data, parsedDesc.data);
    return {
      ok: true,
      data: { id: group.id }
    };
  } catch (error) {
    return toActionError(error);
  }
}

export async function getMyGroups() {
  const user = await requireUser();
  return await getMyGroupsQuery(user.id);
}

export async function getGroupById(groupId: number) {
  const user = await requireUser();
  const id = idSchema.parse(groupId);
  return await getGroupByIdQuery(user.id, id);
}

export async function joinGroup(formData: FormData) {
  const user = await requireUser();

  const code = joinCodeSchema.parse(Number(formData.get("joinCode") ?? ""));

  await joinGroupByCode(user.id, code);
  redirect(`/groups`);
}

export async function acceptJoinRequest(requesterId: string, groupId: number, accepted: boolean) {
  const user = await requireUser();
  if (accepted) {
    return await acceptJoinRequestQuery(user.id, requesterId, groupId);
  } else {
    return await denyJoinRequestQuery(user.id, requesterId, groupId);
  }
}

export async function leaveGroup(groupId: number) {
  const id = idSchema.parse(groupId);
  const user = await requireUser();

  const membership = await prisma.membership.findFirst({
    where: {userId: user.id, groupId: id},
  });
  if (!membership) return;

  if ((membership?.role == "ADMIN") && !(await canRemoveOwnerFromGroup(id))) {
    // TODO: implement a better handler for this when you add in toast messages
    // TODO: catch the possible race of two admins leaving at the same time
    console.log("Cannot leave, you are the admin :(");
    return;
  }

  await leaveGroupQuery(user.id, id);
  redirect(`/groups`);
}

export async function getGroupMemberCount(groupId: number) {
  const id = idSchema.parse(groupId)
  const user = await requireUser();
  return await getGroupMemberCountQuery(user.id, id);
}

export async function getGroupMembers(groupId: number) {
  const id = idSchema.parse(groupId)
  const user = await requireUser();
  return await getGroupMemberQuery(id, user.id);
}

export async function getApprovals(groupId: number) {
  const id = idSchema.parse(groupId);
  const user = await requireUser();
  return await getApprovalsQuery(user.id, id);
}

export async function removeMember(groupId: number, removalId: string) {
  const id = idSchema.parse(groupId)
  const user = await requireUser();
  return await removeMemberQuery(user.id, removalId, id)
}

export async function editGroup(groupId: number, formData: FormData): Promise<ActionResult<{ id: number }>> {
  try {
    const user = await requireUser();
    const parsedName = nameSchema.safeParse(formData.get("name"));
    const parsedDesc = descriptionSchema.safeParse(formData.get("description"));

    if (!parsedName.success) {
      return toActionError(parsedName.error);
    } else if (!parsedDesc.success) {
      return toActionError(parsedDesc.error);
    }
    const group = await editGroupQuery(user.id, groupId, parsedName.data, parsedDesc.data);
    return {
      ok: true,
      data: { id: group.id }
    };
  } catch (error) {
    return toActionError(error);
  }
}
