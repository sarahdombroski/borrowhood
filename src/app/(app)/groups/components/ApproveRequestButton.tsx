"use client"

import { useRef, useTransition } from "react";
import { acceptJoinRequest } from "../actions";
import toast from "react-hot-toast";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ApproveRequestButton({requesterId, groupId, requesterName}: {requesterId: string, groupId: number, requesterName: string}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransaction] = useTransition();
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransaction(async () => {
      const result = await acceptJoinRequest(requesterId, groupId, true);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Member accepted successfully");
      dialogRef.current?.close();
      router.refresh();
    })
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-lg border px-4 py-2"
      ><Check /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <h2 className="mb-4 text-xl font-semibold">Approve request?</h2>
        <p>For {requesterName}</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
            >Cancel</button>
            <button 
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
            >
              {isPending ? "Approving..." : "Approve"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
