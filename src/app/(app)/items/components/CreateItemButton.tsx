"use client"

import { useRef, useState, useTransition } from "react";
import { createItem } from "../actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PhotoUploader, { type PhotoUploadConfig } from "@/app/components/PhotoUploader";
import { MAX_ITEM_PHOTOS } from "@/lib/item-photos";

export default function CreateItemButton({ photoUpload }: { photoUpload?: PhotoUploadConfig }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploaderOpen, setUploaderOpen] = useState(false);
  const router = useRouter();

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploaderOpen || isPending) return;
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
        onClick={() => {
          setDialogOpen(true);
          dialogRef.current?.showModal();
        }}
        className="rounded-full bg-[var(--primary-color)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--secondary-color)] hover:shadow-md">
          Create Item
      </button>

      <dialog 
        ref={dialogRef}
        onClose={() => {
          setDialogOpen(false);
          setUploaderOpen(false);
          setPhotoIds([]);
        }}
        className="m-auto w-full max-w-lg rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <h2 className="mb-5 text-2xl font-bold">Create an item</h2>
        <form onSubmit={handleCreate} className="space-y-5">
          <input 
            name="name" 
            placeholder="Item name" 
            required 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
          />
          <input 
            name="description" 
            placeholder="Description" 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
          />
          <input 
            name="category" 
            placeholder="Category" 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
          />
          <input 
            name="conditionNotes" 
            placeholder="Borrowing Condition Notes" 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
          />
          <input 
            name="replacementValue" 
            placeholder="Replacement Value" 
            className="w-full rounded-xl border border-[var(--primary-color)]/20 bg-white px-3 py-2.5 outline-none transition focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
          />

          {dialogOpen && photoUpload && (
            <div>
              <PhotoUploader
                config={photoUpload}
                disabled={isPending || uploaderOpen || photoIds.length >= MAX_ITEM_PHOTOS}
                onOpenChange={setUploaderOpen}
                onUploaded={(id) => setPhotoIds((prev) => prev.includes(id) ? prev : [...prev, id])}
              />
              <p role="status" className="mt-2 text-sm text-[var(--foreground)]">
                {photoIds.length} of {MAX_ITEM_PHOTOS} photos uploaded
              </p>
            </div>
          )}
          {!photoUpload && <p className="text-sm text-[var(--foreground)]">Photo uploads are unavailable.</p>}

          {photoIds.map((id) => (
            <input key={id} type="hidden" name="photoPublicIds" value={id} />
          ))}
          
          <div className="flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => dialogRef.current?.close()}
              className="rounded-full border border-[var(--primary-color)]/20 px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
              >Cancel</button>
            <button 
              type="submit"
              className="rounded-full bg-[var(--primary-color)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
            disabled={isPending || uploaderOpen}
            >{isPending ? "Creating..." : "Create Item"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
