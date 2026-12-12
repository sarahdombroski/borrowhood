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
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <section className="mb-8 rounded-[2rem] bg-[var(--primary-color)] px-6 py-8 text-white shadow-xl shadow-[var(--primary-color)]/15 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              {group.name}
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-white/80">
              {group.description}
            </p>
          </div><div className="flex items-center gap-3"><span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">Your role: {membership.role}</span>
        <LeaveGroupButton groupId={group.id} groupName={group.name} isIcon={false} />
        </div></div>
      </section>
      {membership.role == "ADMIN" &&
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[var(--primary-color)]/10 bg-white/75 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-[var(--foreground)]">Join code: <span className="font-bold tracking-widest text-[var(--ink-color)]">{group?.joinCode}</span></p>
          <EditGroupButton groupId={groupId} groupName={group.name} groupDescription={group.description} />
        </div>
      }
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-bold text-[var(--ink-color)]">Members</h2><span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{members.length} total</span></div>
          <ul className="divide-y divide-[var(--primary-color)]/10">{members.map((member) => (
            <li key={member.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-semibold text-[var(--ink-color)]">{member.user.name}</p><p className="mt-1 text-xs text-[var(--foreground)]">{member.user.email}</p></div>
              <div className="flex items-center justify-between gap-4 sm:justify-end"><p className="text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{member.role}</p>
                {member.role !== "ADMIN" && membership.role === "ADMIN" && <RemoveMemberButton groupId={groupId} groupName={group.name} memberName={member.user.name} memberId={member.user.id} />}
              </div>
            </li>
          ))}</ul>

          {membership.role === "ADMIN" && (
            <>
              <h2 className="mb-4 mt-8 border-t border-[var(--primary-color)]/10 pt-6 text-xl font-bold text-[var(--ink-color)]">Requesters</h2>
              <ul className="divide-y divide-[var(--primary-color)]/10">{approvals?.map((member) => (
                <li key={member.id} className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                    <div><p className="font-semibold text-[var(--ink-color)]">{member.user.name}</p><p className="mt-1 text-xs text-[var(--foreground)]">{member.user.email}</p></div>
                    <div className="flex gap-2">
                      <DenyRequestButton requesterId={member.user.id} groupId={groupId} requesterName={member.user.name} />
                      <ApproveRequestButton requesterId={member.user.id} groupId={groupId} requesterName={member.user.name} />
                    </div>
                </li>
              ))}</ul>
            </>
          )}
        </section>
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-bold text-[var(--ink-color)]">Items</h2></div>
          <ItemFilterBar />
          <ul className="mt-4 divide-y divide-[var(--primary-color)]/10">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-4 first:pt-1">
                <p className="font-semibold text-[var(--ink-color)]">{item.name}</p>
                <Link className="rounded-full bg-[var(--primary-color)] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[var(--secondary-color)]" href={`../items/${item.id}/reserve?groupId=${groupId}`}>Reserve</Link>
                </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
