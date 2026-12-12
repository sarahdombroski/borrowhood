import Link from "next/link";
import { getOthersReservations, getReservations } from "./actions";
import { getItemById } from "../items/actions";
import ApproveReservationButton from "./components/ApproveReservationButton";
import DenyReservationButton from "./components/DenyReservationButton";
import { SaveOffline } from "@/app/components/SaveOffline";
import { getCurrentUser } from "@/lib/session";
import { NotFoundError } from "@/lib/errors";

export default async function Reservations() {
  const user = await getCurrentUser();
  if (!user) throw new NotFoundError();
  const reservations = await getReservations();
  const reservedItems = await Promise.all(
    reservations.map(async (r) => {
      const item = await getItemById(r.itemId);
      return {
        reservation: r,
        item
      };
    }),
  );
  
  const othersReservations = await getOthersReservations();
  const othersReservedItems = await Promise.all(
    othersReservations.map(async (r) => {
      const item = await getItemById(r.itemId);
      return {
        reservation: r,
        borrower: r.borrower,
        item: item
      };
    }),
  );

  const offlineData = {
    mine: reservedItems.map(({ reservation: r, item }) => ({
      id: r.id,
      itemName: item?.name ?? "Unknown item",
      status: r.status,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString(),
    })),
    onMyItems: othersReservedItems.map(({ reservation: r, borrower, item }) => ({
      id: r.id,
      itemName: item?.name ?? "Unknown item",
      borrowerName: borrower.name,
      status: r.status,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString(),
    })),
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <SaveOffline userId={user.id} data={offlineData} />
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Keep track of every handoff</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">Reservations</h1><p className="mt-2 text-[var(--foreground)]">Review requests, upcoming loans, and items that need your attention.</p></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between"><div><p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">Your lending shelf</p><h2 className="mt-1 text-2xl font-bold text-[var(--ink-color)]">On my items</h2></div><span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{othersReservedItems.length}</span></div>
          <ul className="divide-y divide-[var(--primary-color)]/10">
          {othersReservedItems.map((r) => (
            <li key={r.reservation.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3"><Link href={`/reservations/${r.reservation.id}`} className="font-semibold text-[var(--ink-color)] transition hover:text-[var(--primary-color)]">{r.item?.name ?? "Unknown item"}</Link><span className="rounded-full bg-[var(--blue-color)]/25 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--ink-color)]">{r.reservation.status}</span></div>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--foreground)]"><p>{r.borrower.name} · {r.reservation.startDate.toLocaleDateString()} - {r.reservation.endDate.toLocaleDateString()}</p>
              {r.reservation.status === "PENDING" && (
                <div className="flex justify-end gap-2">
                  <ApproveReservationButton reservation={r.reservation} borrowerName={r.borrower.name} itemName={r.item?.name} />
                  <DenyReservationButton reservation={r.reservation} borrowerName={r.borrower.name} itemName={r.item?.name} />
                </div>
              )}
              </div>
            </li>
          ))}
          </ul>
          {othersReservedItems.length === 0 && <div className="rounded-2xl bg-[var(--background)]/65 px-5 py-8 text-center text-sm text-[var(--foreground)]">No one has requested your items yet.</div>}
        </section>
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7"><div className="mb-5 flex items-center justify-between"><div><p className="text-sm font-semibold uppercase tracking-wider text-[var(--secondary-color)]">Your borrowing shelf</p><h2 className="mt-1 text-2xl font-bold text-[var(--ink-color)]">My reservations</h2></div><span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{reservedItems.length}</span></div>
          <ul className="divide-y divide-[var(--primary-color)]/10">
          {reservedItems.map((r) => (
              <li key={r.reservation.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0"><div className="flex items-start justify-between gap-3"><Link href={`/reservations/${r.reservation.id}`} className="font-semibold text-[var(--ink-color)] transition hover:text-[var(--primary-color)]">{r.item?.name ?? "Unknown item"}</Link><span className="rounded-full bg-[var(--blue-color)]/25 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--ink-color)]">{r.reservation.status}</span></div><p className="text-sm text-[var(--foreground)]">{r.reservation.startDate.toLocaleDateString()} - {r.reservation.endDate.toLocaleDateString()}</p>
              </li>
          ))}
          </ul>
          {reservedItems.length === 0 && <div className="rounded-2xl bg-[var(--background)]/65 px-5 py-8 text-center text-sm text-[var(--foreground)]">You don&apos;t have any reservations yet.</div>}
        </section>
      </div>
    </main>
  )
}
