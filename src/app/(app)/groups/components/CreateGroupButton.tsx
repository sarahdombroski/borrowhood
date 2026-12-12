"use client"

import { useRef, useTransition } from "react";
import { createGroup } from "../actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function CreateGroupButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransaction] = useTransition();
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransaction(async () => {
      const result = await createGroup(formData);
      if (!result.ok) {
        toast.error(result.error.message);
        return;
      }
      toast.success("Group created successfully");
      dialogRef.current?.close();
      router.push(`/groups/${result.data.id}`)
    })
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-full bg-[var(--primary-color)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--secondary-color)] hover:shadow-md"
      >Create Group</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <h2 className="mb-5 text-2xl font-bold">Create a group</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <input 
            name="name" 
            placeholder="Group name" 
            required 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]" />
          <input 
            name="description" 
            placeholder="Description" 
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
              {isPending ? "Creating..." : "Create Group"}
            </button>
          </div>
          {/* TODO: Create some kind of warning when create fails */}
        </form>
      </dialog>
    </>
  );
}
