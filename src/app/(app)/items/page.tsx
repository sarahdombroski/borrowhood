import Link from "next/link";
import { v2 as cloudinary } from "cloudinary";
import { getCurrentAvailability, getNextReservation } from "./actions";
import CreateItemButton from "./components/CreateItemButton";
import { Item } from "@/app/generated/prisma/client";
import { itemPhotoFolder } from "@/lib/item-photos";
import { getMyItemsQuery } from "@/lib/queries/items";
import { requireUser } from "@/lib/session";
import { itemFiltersSchema } from "@/lib/validation/schemas";
import { ItemFilterBar } from "../reservations/components/ItemFilterBar";

export default async function Items({ searchParams }: {searchParams: Promise<{ q?: string }>} ) {
  const user = await requireUser();
  const filters = itemFiltersSchema.parse(await searchParams);
  const items = await getMyItemsQuery(user.id, filters);
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  const photoUpload = cloud_name && api_key && api_secret
    ? { cloudName: cloud_name, apiKey: api_key, folder: itemPhotoFolder(user.id) }
    : undefined;
  const itemsInformation = await Promise.all(
    items.map((item) => getItemAvaliability(item))
  );

  async function getItemAvaliability(item: Item) {
    const availability = await getCurrentAvailability(item.id);
    const currentAvailability = availability?.status;
    const nextReservation = await getNextReservation(item.id);
    return {item, currentAvailability, nextReservation};
  }
  
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Your collection</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">Items</h1><p className="mt-2 text-[var(--foreground)]">Keep your shared things organized and ready to lend.</p></div>
        <CreateItemButton photoUpload={photoUpload} />
      </div>

      <div className="mb-5 rounded-2xl border border-[var(--primary-color)]/10 bg-white/70 p-3 shadow-sm">
        <ItemFilterBar />
      </div>

      <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-bold text-[var(--ink-color)]">Your items</h2><span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--secondary-color)]">{itemsInformation.length} {itemsInformation.length === 1 ? "item" : "items"}</span></div>
      <ul className="divide-y divide-[var(--primary-color)]/10">
        {itemsInformation.map((info) => (
          <li key={info.item.id} className="flex flex-col gap-3 py-4 first:pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Link href={`/items/${info.item.id}`} className="font-semibold text-[var(--ink-color)] transition hover:text-[var(--primary-color)]">{info.item.name}</Link>
            <div className="flex flex-wrap items-center gap-3 text-sm"><span className="rounded-full bg-[var(--blue-color)]/25 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--ink-color)]">{info.currentAvailability === "OWNER_BLACKED_OUT" ? "BLACKED OUT" : info.currentAvailability ?? "AVAILABLE"}</span>
            {String(info.nextReservation) !== "undefined to undefined" && (
              <p className="text-[var(--foreground)]">Next: {String(info.nextReservation)}</p>
            )}
            {String(info.nextReservation) === "undefined to undefined" && <p className="text-[var(--foreground)]">No reservations</p>}</div>
          </li>
        ))}
      </ul>
      {itemsInformation.length === 0 && <div className="rounded-2xl bg-[var(--background)]/65 px-5 py-10 text-center"><p className="font-semibold text-[var(--ink-color)]">You haven&apos;t added any items yet.</p><p className="mt-1 text-sm text-[var(--foreground)]">Create an item to start sharing with your groups.</p></div>}
      </section>
    </main>
  )
}
