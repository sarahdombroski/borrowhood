import { requireMember } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { notFound } from "next/navigation";
import { getVisibleItems } from "../../items/actions";
import Link from "next/link";
import LeaveGroupButton from "../components/LeaveGroupButton";
import { getApprovals, getGroupById, getGroupMembers } from "../actions";
import { NotFoundError } from "@/lib/errors";
import { idParamSchema } from "@/lib/validation/schemas";
import { ItemFilterBar } from "../../reservations/components/ItemFilterBar";
import ApproveRequestButton from "../components/ApproveRequestButton";
import DenyRequestButton from "../components/DenyRequestButton";
import RemoveMemberButton from "../components/RemoveMemberButton";
import { Pencil } from "lucide-react";
import EditGroupButton from "../components/EditGroupButton";

export default async function GroupPage({ 
    params, 
    searchParams 
  } : { 
    params: Promise<{ groupId: string }>;
    searchParams: Promise<{ q?: string }>;
  }) {
  const { groupId: rawGroupId } = await params;
  const filters = await searchParams;
  const groupId = Number(idParamSchema.parse(rawGroupId));
  const user = await getCurrentUser();
  if (!user) notFound();
  
  const group = await getGroupById(groupId);
  if (!group) throw new NotFoundError();
  const membership = await requireMember(user.id, groupId);
  const items = await getVisibleItems(group.id, filters);
  const members = await getGroupMembers(groupId);
  let approvals;
  if (membership.role === "ADMIN")
    approvals = await getApprovals(groupId);

  return (
    <>
      <h1 className="text-center">{group.name}</h1>
      <p className="text-center">{group.description}</p>
      <div className="flex justify-evenly">
        <p>Your role: {membership.role}</p>
        <LeaveGroupButton groupId={group.id} groupName={group.name} isIcon={false} />
      </div>
      {membership.role == "ADMIN" &&
        <div className="flex justify-evenly">
          <p className="text-center">Join code: {group?.joinCode}</p>
          <EditGroupButton groupId={groupId} groupName={group.name} groupDescription={group.description} />
        </div>
      }
      <div className="md:grid grid-cols-[1fr_1fr] items-center gap-4 py-2 m-2">
        <ul className="border rounded p-3 min-h-[50vh] mb-3 md:mb-0">
          <h2 className="text-center">Members</h2>
          {members.map((member) => (
            <li key={member.id} className="md:grid grid-cols-[1fr_1fr] items_center">
              <div className="flex justify-between">
                <p>{member.user.name}</p>
                <p>{member.role}</p>
              </div>
              <div className="flex justify-between">
                {member.role !== "ADMIN" && membership.role === "ADMIN" && (
                  <RemoveMemberButton groupId={groupId} groupName={group.name} memberName={member.user.name} memberId={member.user.id} />
                )}
                <p className="text-right">{member.user.email}</p>
              </div>
            </li>
          ))}

          {membership.role === "ADMIN" && (
            <>
              <h2 className="text-center">Requesters</h2>
              {approvals?.map((member) => (
                <li key={member.id} className="md:grid grid-cols-[1fr_1fr] items_center">
                  <div className="flex justify-between">
                    <p>{member.user.name}</p>
                    <div>
                      <DenyRequestButton requesterId={member.user.id} groupId={groupId} requesterName={member.user.name} />
                      <ApproveRequestButton requesterId={member.user.id} groupId={groupId} requesterName={member.user.name} />
                    </div>
                  </div>
                  <p className="text-right">{member.user.email}</p>
                </li>
              ))}
            </>
          )}
        </ul>
        <div className="border rounded p-3 min-h-[50vh]">
          <h2 className="text-center">Items</h2>
          <ItemFilterBar />
          <ul>
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[1fr_auto]">
                <p>{item.name}</p>
                <Link href={`../items/${item.id}/reserve?groupId=${groupId}`}>Reserve</Link>
                </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}