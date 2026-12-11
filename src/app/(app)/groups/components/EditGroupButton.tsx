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
        className="rounded-lg border px-4 py-2"
      ><Pencil /></button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <h2 className="mb-4 text-xl font-semibold">Edit Group:</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <input 
            name="name" 
            placeholder="Group name" 
            defaultValue={groupName}
            required 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
          <input 
            name="description" 
            placeholder="Description" 
            defaultValue={String(groupDescription)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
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
              {isPending ? "Saving..." : "Save"}
            </button>
          </div>
          {/* TODO: Create some kind of warning when create fails */}
        </form>
      </dialog>
    </>
  );
}
