import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import CreateGroupButton from "./components/CreateGroupButton";
import JoinGroupButton from "./components/JoinGroupButton";
import LeaveGroupButton from "@/app/(app)/groups/components/LeaveGroupButton";
import { getGroupMemberCount } from "./actions";
import { House, UsersRound } from "lucide-react";

export default async function Groups() {
  const user = await getCurrentUser();
  const memberships = await prisma.membership.findMany({
    where: { userId: user!.id },
    include: { group: true },
  });

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Your community</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">Groups</h1><p className="mt-2 text-[var(--foreground)]">Share useful things with the people around you.</p></div>
        <div className="flex gap-2"><CreateGroupButton /><JoinGroupButton /></div>
      </div>

      <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-bold text-[var(--ink-color)]">My groups</h2><span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{memberships.length} {memberships.length === 1 ? "group" : "groups"}</span></div>
      <ul className="divide-y divide-[var(--primary-color)]/10">
        {memberships.map((m) => (
          <li key={m.group.id} className="flex flex-col gap-4 py-5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-color)]/10 text-lg font-bold text-[var(--primary-color)]">{m.group.name.charAt(0).toUpperCase()}</div>
              <div className="min-w-0"><Link href={`/groups/${m.group.id}`} className="font-bold text-[var(--ink-color)] transition hover:text-[var(--primary-color)]"><p className="truncate">{m.group.name}</p></Link>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]">{m.role}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <div className="flex items-center gap-2 text-sm text-[var(--foreground)]"><UsersRound size={18} className="text-[var(--primary-color)]" /><p>{getGroupMemberCount(m.group.id)} Members</p></div>
              <div className="flex items-center gap-1">
                <Link href={`/groups/${m.group.id}`} aria-label={`Open ${m.group.name}`} className="rounded-xl p-2 text-[var(--foreground)] transition hover:bg-[var(--primary-color)]/10 hover:text-[var(--primary-color)]"><House size={19} /></Link>
                <LeaveGroupButton groupId={m.group.id} groupName={m.group.name} isIcon={true} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      {memberships.length === 0 && <div className="rounded-2xl bg-[var(--background)]/65 px-5 py-10 text-center"><p className="font-semibold text-[var(--ink-color)]">You haven&apos;t joined any groups yet.</p><p className="mt-1 text-sm text-[var(--foreground)]">Create a group or join one with an invite code to get started.</p></div>}
      </section>
    </main>
  )
}
