import Link from "next/link";
import { getCurrentAvailability, getMyItems, getNextReservation } from "./actions";
import CreateItemButton from "./components/CreateItemButton";
import { Item } from "@/app/generated/prisma/client";
import { ItemFilterBar } from "../reservations/components/ItemFilterBar";

export default async function Items({ searchParams }: {searchParams: Promise<{ q?: string }>} ) {
  const filters = await searchParams;
  const items = await getMyItems(filters);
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
        <CreateItemButton />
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