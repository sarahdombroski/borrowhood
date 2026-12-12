"use client"

import { useRef, useTransition } from "react";
import { Reservation } from "@/app/generated/prisma/client";
import { markPickedUp } from "../actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function PickedUpButton({ reservation, borrowerName, itemName }: { reservation: Reservation, borrowerName: string, itemName?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmPickedUp() {
    startTransition(async () => {
      const result = await markPickedUp(reservation.id);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Reservation marked as picked up");
      dialogRef.current?.close();
      router.push("/reservations");
    });
  }

  return (
    <>
      <button 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-full bg-[var(--primary-color)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
      >Mark Picked Up</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <p className="mb-3 text-lg font-semibold">Has {borrowerName} picked up {itemName}?</p>
        <p className="mb-6 text-sm text-[var(--foreground)]">This will update their reservation to PICKED_UP status, which helps track the item so you and {borrowerName} can know who is in possession of it.</p>
        
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
          >Back</button>
          <button 
            onClick={confirmPickedUp} 
            disabled={isPending}
            className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
          >{isPending ? "Confirming..." : "Yes, confirm"}</button>
        </div>
      </dialog>
    </>
  );
}
