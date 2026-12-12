"use client"

import { useRef, useTransition } from "react";
import { declineRequest } from "../actions";
import { Reservation } from "@/app/generated/prisma/client";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function DenyReservationButton({ reservation, borrowerName, itemName }: { reservation: Reservation, borrowerName: string, itemName?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmDeny() {
    startTransition(async () => {
      const result = await declineRequest(reservation.id);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Reservation denied");
      dialogRef.current?.close();
      router.push("/reservations");
    });
  }

  return (
    <>
      <button 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-xl border border-[var(--primary-color)]/15 bg-[var(--primary-color)]/10 p-2 text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/20"
      ><X /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <p className="text-sm text-[var(--foreground)]">{borrowerName} has requested to borrow {itemName} from {reservation.startDate.toLocaleDateString()} to {reservation.endDate.toLocaleDateString()}</p>
        <p className="mb-6 mt-3 text-lg font-semibold">Deny reservation for {itemName}?</p>
        
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
          >Back</button>
          <button 
            onClick={confirmDeny} 
            disabled={isPending}
            className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
          >{isPending ? "Cancelling..." : "Yes, deny"}</button>
        </div>
      </dialog>
    </>
  );
}
