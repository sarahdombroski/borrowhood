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
        className="rounded-xl border border-[var(--primary-color)]/15 bg-[var(--primary-color)]/10 p-2 text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/20"
      ><Check /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <h2 className="mb-2 text-2xl font-bold">Approve request?</h2>
        <p className="mb-6 text-sm text-[var(--foreground)]">For {requesterName}</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => dialogRef.current?.close()}
              className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
            >Cancel</button>
            <button 
              type="submit"
              className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
            >
              {isPending ? "Approving..." : "Approve"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
