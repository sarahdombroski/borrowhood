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
        className="rounded-lg border px-4 py-2"
      >Share to Group</button>

      <dialog 
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
      >
        <h2 className="mb-4 text-xl font-semibold">Share {itemName} with the following groups:</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <ul className="flex flex-col gap-2">
          {groups.map((g) => (
            <li key={g.id} className="block">
              <label className="flex items-center gap-2">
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
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
            >Cancel</button>
            <button 
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 transition"
            >
              {isPending ? "Sharing..." : "Share with Group(s)"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
