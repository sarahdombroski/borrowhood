"use client"

import { useRef, useTransition } from "react";
import { setItemVisibility } from "../actions";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

type ShareableGroup = {
  id: number;
  name: string;
};

export default function ShareWithGroupButton({
    itemId,
    itemName,
    groups,
    sharedGroupIds,
  }: {
    itemId: number;
    itemName: string;
    groups: ShareableGroup[];
    sharedGroupIds: number[];
  }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
     e.preventDefault();
      const formData = new FormData(e.currentTarget);
      startTransition(async () => {
        const result = await setItemVisibility(itemId, formData);
        if (!result.ok) { toast.error(result.error.message); return; }
        toast.success("Sharing settings updated");
        dialogRef.current?.close();
        router.refresh();
      });
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-full bg-[var(--primary-color)] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--secondary-color)]"
      >Share to Group</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-3xl border border-[var(--primary-color)]/10 bg-[var(--background)] p-6 text-[var(--ink-color)] shadow-2xl backdrop:bg-[var(--ink-color)]/50"
      >
        <h2 className="mb-5 text-2xl font-bold">Share {itemName}</h2><p className="mb-5 text-sm text-[var(--foreground)]">Choose which groups can see this item.</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <ul className="flex flex-col gap-2">
          {groups.map((g) => (
            <li key={g.id} className="block rounded-xl bg-white px-3 py-2">
              <label className="flex items-center gap-3 font-semibold text-[var(--ink-color)]">
                <input
                  type="checkbox"
                  name="groupIds"
                  value={g.id}
                  defaultChecked={sharedGroupIds.includes(g.id)}
                />
                {g.name}
              </label>
            </li>
          ))}
          </ul>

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
              {isPending ? "Sharing..." : "Share with Group(s)"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
