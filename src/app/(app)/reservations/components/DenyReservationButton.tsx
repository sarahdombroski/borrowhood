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
        className="rounded-lg border px-3 py-1"
      ><X /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <p>{borrowerName} has requested to borrow {itemName} from {reservation.startDate.toLocaleDateString()} to {reservation.endDate.toLocaleDateString()}</p>
        <p>Deny reservation for {itemName}?</p>
        
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
          >Back</button>
          <button 
            onClick={confirmDeny} 
            disabled={isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
          >{isPending ? "Cancelling..." : "Yes, deny"}</button>
        </div>
      </dialog>
    </>
  );
}
