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
    <main>
      <div className="text-center">
        <h1>Items</h1>
        <CreateItemButton photoUpload={photoUpload} />
      </div>

      <div className="w-full px-3 py-4">
        <ItemFilterBar />
      </div>

      <ul className="border rounded m-3 p-3 min-h-[50vh]">
        {itemsInformation.map((info) => (
          <li key={info.item.id} className="md:grid md:grid-cols-[2fr_1fr_auto] items_center gap-4 py-2">
            <div className="flex justify-between">
              <Link href={`/items/${info.item.id}`}>{info.item.name}</Link>
              {info.currentAvailability === "OWNER_BLACKED_OUT" ? (
                <p>BLACKED OUT</p>
              ) : (
                <p>{info.currentAvailability}</p>
              )}
              {String(info.nextReservation) === "undefined to undefined" && (
                <p className="text-right">No reservations</p>
              )}
            </div>
            {String(info.nextReservation) !== "undefined to undefined" && (
              <p className="text-right">{String(info.nextReservation)}</p>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
