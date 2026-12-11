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
      <button onClick={() => dialogRef.current?.showModal()}>
        <Trash size={20} strokeWidth={3} />
      </button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <p>Remove {memberName} from {groupName}? They&apos;ll need a new invite to rejoin.</p>
        <div className="flex justify-end gap-3">
          <button 
            onClick={() => dialogRef.current?.close()} 
            disabled={isPending}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
          >Cancel</button>
          <button 
            onClick={confirmLeave} 
            disabled={isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
          >{isPending ? "Removing..." : "Yes, remove"}</button>
        </div>
      </dialog>
    </>
  );
}
