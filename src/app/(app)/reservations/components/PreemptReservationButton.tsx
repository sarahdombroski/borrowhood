"use client"

import { useRef, useTransition } from "react";
import { preemptItem } from "../actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function PreemptReservationButton({ reservationId, itemName }: { reservationId: number, itemName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmPreempt() {
    startTransition(async () => {
      const result = await preemptItem(reservationId, "preempted bc i said so");
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Reservation preempted");
      dialogRef.current?.close();
      router.push("/reservations");
    });
  }

  return (
    <>
      <button 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-full border border-[var(--primary-color)]/25 px-4 py-2.5 text-sm font-bold text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/10"
      >Preempt Reservation</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <p className="mb-6 text-lg font-semibold">Cancel the reservation on {itemName}? <span className="text-sm font-normal text-[var(--foreground)]">The borrower will get a notification informing them of the change.</span></p>
        
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
          >Back</button>
          <button 
            onClick={confirmPreempt} 
            disabled={isPending}
            className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
          >{isPending ? "Cancelling..." : "Yes, preempt"}</button>
        </div>
      </dialog>
    </>
  );
}
