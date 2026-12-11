"use client"

import { useRef, useTransition } from "react";
import { createItem } from "../actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function CreateItemButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await createItem(formData);
      if (!result.ok) { toast.error(result.error.message); return; }
      toast.success("Item created successfully");
      dialogRef.current?.close();
      router.push(`/items/${result.data.id}`);
    });
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-lg border px-4 py-2">
          Create Item
      </button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <h2 className="mb-4 text-xl font-semibold">Create an item:</h2>
        <form onSubmit={handleCreate} className="space-y-5">
          <input 
            name="name" 
            placeholder="Item name" 
            required 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
          />
          <input 
            name="description" 
            placeholder="Description" 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
          />
          <input 
            name="category" 
            placeholder="Category" 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
          />
          <input 
            name="conditionNotes" 
            placeholder="Borrowing Condition Notes" 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
          />
          <input 
            name="replacementValue" 
            placeholder="Replacement Value" 
            className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200" 
          />
          
          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
              >Cancel</button>
            <button 
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
            disabled={isPending}
            >{isPending ? "Creating..." : "Create Item"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
