"use client"

import { useRef, useTransition } from "react";
import { leaveGroup } from "../actions";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function LeaveGroupButton({ groupId, groupName, isIcon }: { groupId: number, groupName: string, isIcon: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmLeave() {
    startTransition(async () => {
      const result = await leaveGroup(groupId);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("You left the group");
      router.push("/groups");
    });
  }

  return (
    <>
      <button className={isIcon ? "rounded-xl p-2 text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/10" : "rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"} onClick={() => dialogRef.current?.showModal()}>{isIcon ? <X size={20} strokeWidth={3} /> : "Leave Group"}</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <p className="mb-6 text-lg font-semibold">Leave {groupName}? <span className="text-sm font-normal text-[var(--foreground)]">You&apos;ll need a new invite to rejoin.</span></p>
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
          >Cancel</button>
          <button 
            onClick={confirmLeave} 
            disabled={isPending}
            className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
          >{isPending ? "Leaving..." : "Yes, leave"}</button>
        </div>
      </dialog>
    </>
  );
}
