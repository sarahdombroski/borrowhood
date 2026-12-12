"use client"

import { useRef, useTransition } from "react";
import { editGroup } from "../actions";
import toast from "react-hot-toast";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";

export default function EditGroupButton({groupId, groupName, groupDescription}: {groupId: number, groupName: string, groupDescription: string | null}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await editGroup(groupId, formData);
      if (!result.ok) {
        toast.error(result.error.message);
        return;
      }
      toast.success("Group updated successfully");
      dialogRef.current?.close();
      router.refresh();
    })
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-xl border border-white/25 bg-white/10 px-3 py-2 transition hover:bg-white/20"
      ><Pencil /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <h2 className="mb-5 text-2xl font-bold">Edit group</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <input 
            name="name" 
            placeholder="Group name" 
            defaultValue={groupName}
            required 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" />
          <input 
            name="description" 
            placeholder="Description" 
            defaultValue={groupDescription || ""}
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" />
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
              {isPending ? "Saving..." : "Save"}
            </button>
          </div>
          {/* TODO: Create some kind of warning when create fails */}
        </form>
      </dialog>
    </>
  );
}
