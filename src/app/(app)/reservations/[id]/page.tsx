import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getReservationById } from "../actions";
import { getItemById } from "../../items/actions";
import CancelReservationButton from "../components/CancelReservationButton";
import PreemptReservationButton from "../components/PreemptReservationButton";
import PickedUpButton from "../components/PickedUpButton";
import ReturnedButton from "../components/ReturnedButton";
import { requireVisibleReservation } from "@/lib/prisma";
import { idParamSchema, idSchema } from "@/lib/validation/schemas";

export default async function ReservationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const reservationId = Number(idParamSchema.parse(id));
  if (!Number.isInteger(reservationId)) notFound();

  await requireVisibleReservation(user.id, reservationId);
  
  const reservation = await getReservationById(reservationId);
  if (!reservation) notFound();

  const item = await getItemById(reservation.itemId);
  if (!item) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Reservation details</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">{item.name}</h1><span className="mt-3 inline-flex rounded-full bg-[var(--blue-color)]/25 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--ink-color)]">{reservation.status}</span></div>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 text-2xl font-bold text-[var(--ink-color)]">Item information</h2>
          <div className="space-y-4 text-sm text-[var(--foreground)]"><p><span className="font-semibold text-[var(--ink-color)]">Description</span><br />{item.description || "No description provided."}</p><p><span className="font-semibold text-[var(--ink-color)]">Category</span><br />{item.category || "Uncategorized"}</p><p><span className="font-semibold text-[var(--ink-color)]">Condition notes</span><br />{item.conditionNotes || "No condition notes."}</p><p><span className="font-semibold text-[var(--ink-color)]">Replacement value</span><br />{item.replacementValue}</p></div>
        </section>
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 text-2xl font-bold text-[var(--ink-color)]">Reservation information</h2>
          <div className="space-y-4 text-sm text-[var(--foreground)]"><p><span className="font-semibold text-[var(--ink-color)]">Status</span><br />{reservation.status}</p><p><span className="font-semibold text-[var(--ink-color)]">Reserved date</span><br />{reservation.startDate.toLocaleDateString()} - {reservation.endDate.toLocaleDateString()}</p><p><span className="font-semibold text-[var(--ink-color)]">Reserved by</span><br />{reservation.borrower.name}</p><p><span className="font-semibold text-[var(--ink-color)]">Contact</span><br />{reservation.borrower.email}</p><p><span className="font-semibold text-[var(--ink-color)]">Created at</span><br />{reservation.createdAt.toLocaleDateString()}</p></div>
        </section>
      </div>
      <div className="flex justify-center mt-5">
        {user.id == reservation.borrowerId && (
          <CancelReservationButton reservationId={reservation.id} itemName={item.name} />
        )}
        {user.id == item.ownerId && (
          <div>
            {reservation.status == "APPROVED" && (
              <PickedUpButton reservation={reservation} itemName={item.name} borrowerName={reservation.borrower.name} />
            )}
            {reservation.status == "PICKED_UP" && (
              <ReturnedButton reservation={reservation} itemName={item.name} borrowerName={reservation.borrower.name} />
            )}
            {((reservation.status == "APPROVED") || (reservation.status == "PICKED_UP")) && (
              <PreemptReservationButton reservationId={reservation.id} itemName={item.name} />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
