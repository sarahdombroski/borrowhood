import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getMyGroupsQuery } from "@/lib/queries/groups";
import { getItemByIdQuery } from "@/lib/queries/items";
import { getCurrentAvailability, getGroupsItemIsSharedWith, getReservedDays } from "../actions";
import DeleteItemButton from "../components/DeleteItemButton";
import ItemPhotoGallery from "../components/ItemPhotoGallery";
import { CheckCheck } from "lucide-react";
import { ReservePicker } from "@/app/components/ReservePicker";
import { idParamSchema } from "@/lib/validation/schemas";
import ShareWithGroupButton from "../components/ShareWithGroupButton";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const itemId = Number(idParamSchema.parse(id));
  if (!Number.isInteger(itemId)) notFound();

  const item = await getItemByIdQuery(user.id, itemId);
  if (!item) notFound();

  if(item.isArchived) notFound();

  const groups = await getMyGroupsQuery(user.id);
  const shareableGroups = groups.map(({ id, name }) => ({ id, name }));
  const sharedWith = await getGroupsItemIsSharedWith(item.id);

  const currentAvailability = await getCurrentAvailability(item.id);
  const booked = await getReservedDays(itemId);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Shared item</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">{item.name}</h1></div><DeleteItemButton itemId={item.id} itemName={item.name} /></div>
      <div className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-4 shadow-sm sm:p-6"><ItemPhotoGallery name={item.name} photoIds={item.imagePublicIds} />
      <div className="mt-6 grid gap-3 text-sm text-[var(--foreground)] sm:grid-cols-2 lg:grid-cols-3">
        <p><span className="font-semibold text-[var(--ink-color)]">Description</span><br />{item.description || "No description provided."}</p><p><span className="font-semibold text-[var(--ink-color)]">Category</span><br />{item.category || "Uncategorized"}</p><p><span className="font-semibold text-[var(--ink-color)]">Condition notes</span><br />{item.conditionNotes || "No condition notes."}</p><p><span className="font-semibold text-[var(--ink-color)]">Replacement value</span><br />{item.replacementValue}</p><p><span className="font-semibold text-[var(--ink-color)]">Last updated</span><br />{item.updatedAt.toLocaleDateString()}</p><p><span className="font-semibold text-[var(--ink-color)]">Current status</span><br /><span className="font-bold text-[var(--secondary-color)]">{currentAvailability?.status ?? "AVAILABLE"}</span></p>
        {currentAvailability?.status == "PICKED_UP" &&
          <p><span className="font-semibold text-[var(--ink-color)]">Reserved by</span><br />{currentAvailability?.borrowerId}</p>
        }
      </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-bold text-[var(--ink-color)]">Groups</h2><span className="text-sm text-[var(--foreground)]">Visibility</span></div><div className="mb-5">
            <ShareWithGroupButton
              itemId={item.id}
              itemName={item.name}
              groups={shareableGroups}
              sharedGroupIds={sharedWith}
            />
          </div><ul className="divide-y divide-[var(--primary-color)]/10">
            {groups.map((group) => (
              <li key={group.id} className="flex items-center justify-between py-3"><p className="font-semibold text-[var(--ink-color)]">{group.name}</p>{sharedWith.includes(group.id) && <CheckCheck size={19} className="text-[var(--primary-color)]" />}
              </li>
            ))}
          </ul>
        </section>
        
        <section className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7"><h2 className="mb-5 text-2xl font-bold text-[var(--ink-color)]">Calendar</h2>
          <ReservePicker itemId={item.id} booked={booked} isOwner={true} />
        </section>
      </div>
    </main>
  );
}
