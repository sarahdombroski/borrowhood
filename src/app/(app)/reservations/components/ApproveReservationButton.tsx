"use client"

import { useRef, useTransition } from "react";
import { approveRequest } from "../actions";
import { Reservation } from "@/app/generated/prisma/client";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ApproveReservationButton({ reservation, borrowerName, itemName }: { reservation: Reservation, borrowerName: string, itemName?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmApprove() {
    startTransition(async () => {
      const result = await approveRequest(reservation.id);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Reservation approved");
      dialogRef.current?.close();
      router.push("/reservations");
    });
  }

  return (
    <>
      <button 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-lg border px-3 py-1"
      ><Check /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <p>{borrowerName} has requested to borrow {itemName} from {reservation.startDate.toLocaleDateString()} to {reservation.endDate.toLocaleDateString()}</p>
        <p>Approve reservation for {itemName}?</p>
        
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
          >Back</button>
          <button 
            onClick={confirmApprove} 
            disabled={isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
          >{isPending ? "Approving..." : "Yes, approve"}</button>
        </div>
      </dialog>
    </>
  );
}
