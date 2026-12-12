import { getCurrentUser } from "@/lib/session";
import { getCurrentAvailability, getItemById, getMyItems } from "../items/actions";
import { notFound } from "next/navigation";
import { Item } from "@/app/generated/prisma/client";
import { getMyGroups } from "../groups/actions";
import { getOthersReservations } from "../reservations/actions";
import { EnableNotifications } from "@/app/components/NotificationManager";
import Link from "next/link";
import { ArrowRight, Boxes, Users } from "lucide-react";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) notFound();
  
  const items = await getMyItems();
  const itemsInformation = await Promise.all(
    items.map((item) => getItemAvaliability(item))
  );
  async function getItemAvaliability(item: Item) {
    const availability = await getCurrentAvailability(item.id);
    let status = availability ? availability.status ?? availability : "AVAILABLE";
    if (status === "OWNER_BLACKED_OUT") status = "BLACKED OUT";
    return {item, status};
  }

  const groups = await getMyGroups();
  const reservations = await getOthersReservations();
  const reservationsAndNames = await Promise.all(
    reservations.map(async (reservation) => {
      const item = await getItemById(reservation.itemId);
      return {reservation, item}
    })
  )

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <section className="relative overflow-hidden rounded-[2rem] bg-[var(--primary-color)] px-6 py-8 text-white shadow-xl shadow-[var(--primary-color)]/15 sm:px-10 sm:py-10">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 right-24 h-72 w-72 rounded-full border-[24px] border-white/5" />
        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl"><p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Your neighborhood library</p><h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Welcome, {user.name}!</h1><p className="mt-3 max-w-md text-base leading-7 text-white/80">Keep track of what you&apos;re sharing, borrowing, and discovering together.</p></div>
        </div>
      </section>

      <EnableNotifications />

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <section className="group rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg lg:col-span-2 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">Needs your attention</p><h2 className="mt-1 text-2xl font-bold text-[var(--ink-color)]">New requests</h2></div><Link href="/reservations" className="flex items-center gap-1 text-sm font-semibold text-[var(--primary-color)] transition hover:gap-2">View all <ArrowRight size={16} aria-hidden="true" /></Link></div>
          {reservationsAndNames.length > 0 ? <ul className="divide-y divide-[var(--primary-color)]/10">{reservationsAndNames.map((reservation) => <li key={reservation.reservation.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"><div><p className="font-semibold text-[var(--ink-color)]">{reservation.item?.name ?? "Unknown item"}</p><p className="mt-1 text-xs text-[var(--foreground)]">Someone in your network is waiting</p></div><span className="rounded-full bg-[var(--blue-color)]/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--ink-color)]">{reservation.reservation.status !== "OWNER_BLACKED_OUT" ? reservation.reservation.status : "BLACKED OUT"}</span></li>)}</ul> : <EmptyState message="No new requests right now." href="/reservations" label="Open reservations" />}
        </section>

        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">
                Your circles
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ink-color)]">
                Groups
              </h2>
            </div>
            <Users className="text-[var(--primary-color)]" aria-hidden="true" />
          </div>
          {groups.length > 0
            ? <ul className="space-y-3">
                {groups.map((group) => <li key={group.id} className="flex items-center justify-between rounded-2xl bg-[var(--background)]/70 px-4 py-3">
                <p className="font-semibold text-[var(--ink-color)]">
                  {group.name}
                </p>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]">
                  {group.role}
                </p>
                </li>)}
              </ul>
            : <EmptyState message="Join a group to start sharing." href="/groups" label="Browse groups" />}</section>

        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg lg:col-span-3 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">
                Your shelf
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ink-color)]">
                Items you&apos;re sharing
              </h2>
            </div>
            <Boxes className="text-[var(--primary-color)]" aria-hidden="true" />
          </div>
          {itemsInformation.length > 0 ?
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {itemsInformation.map((item) =>
                <li key={item.item.id} className="flex items-center justify-between rounded-2xl border border-[var(--primary-color)]/10 bg-[var(--background)]/45 px-4 py-4">
                  <p className="font-semibold text-[var(--ink-color)]">
                    {item.item.name}
                  </p>
                  <span className="text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">
                    {item.status}
                  </span>
                </li>
              )}
            </ul>
            : <EmptyState message="You haven&apos;t added any items yet." href="/items" label="Add an item" />
          }
        </section>
      </div>
    </main>
  );
}

function EmptyState({ message, href, label }: { message: string; href: string; label: string }) {
  return <div className="rounded-2xl bg-[var(--background)]/60 px-4 py-6 text-center"><p className="text-sm text-[var(--foreground)]">{message}</p><Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--primary-color)] hover:underline">{label} <ArrowRight size={15} aria-hidden="true" /></Link></div>;
}
