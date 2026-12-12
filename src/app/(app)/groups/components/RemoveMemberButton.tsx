"use client"

import { useRef, useTransition } from "react";
import { removeMember } from "../actions";
import { Trash } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function RemoveMemberButton({ groupId, groupName, memberName, memberId }: { groupId: number, groupName: string, memberName: string, memberId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmLeave() {
    startTransition(async () => {
      const result = await removeMember(groupId, memberId);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success(`${memberName} was removed from the group`);
      dialogRef.current?.close();
      router.refresh();
    });
  }

  return (
    <>
      <button className="rounded-xl p-2 text-[var(--primary-color)] transition hover:bg-[var(--primary-color)]/10" onClick={() => dialogRef.current?.showModal()}>
        <Trash size={20} strokeWidth={3} />
      </button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <p className="mb-6 text-lg font-semibold">Remove {memberName} from {groupName}? <span className="text-sm font-normal text-[var(--foreground)]">They&apos;ll need a new invite to rejoin.</span></p>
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
          >{isPending ? "Removing..." : "Yes, remove"}</button>
        </div>
      </dialog>
    </>
  );
}
