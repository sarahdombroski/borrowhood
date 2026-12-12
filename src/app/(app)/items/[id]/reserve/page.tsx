import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getItemByIdQuery } from "@/lib/queries/items";
import { ReservePicker } from "@/app/components/ReservePicker";
import { getReservedDays } from "../../actions";
import ItemPhotoGallery from "../../components/ItemPhotoGallery";
import Link from "next/link";
import { ArrowBigLeft } from "lucide-react";
import { idParamSchema } from "@/lib/validation/schemas";

export default async function ReserveItem({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>;
  searchParams: Promise<{ gId?: string }>; 
}) {
  const user = await requireUser();
  const { id } = await params;
  const { gId } = await searchParams;
  const itemId = Number(idParamSchema.parse(id));
  let groupId = undefined;
  if (gId) {
    groupId = Number(idParamSchema.parse(gId));
  }
  if (!Number.isInteger(itemId)) notFound();

  const item = await getItemByIdQuery(user.id, itemId);
  if (!item) notFound();
  if(item.isArchived) notFound();

  const booked = await getReservedDays(itemId);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--secondary-color)]">Borrow an item</p><h1 className="mt-1 text-4xl font-bold tracking-tight text-[var(--ink-color)]">Reserve: {item.name}</h1></div>
      {groupId !== undefined && (
        <Link href={`/groups/${groupId}`} className="flex items-center gap-2 text-sm font-bold text-[var(--primary-color)] transition hover:gap-3"><ArrowBigLeft size={18} />Back to group</Link>
      )}
      </div><div className="rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-4 shadow-sm sm:p-6"><ItemPhotoGallery name={item.name} photoIds={item.imagePublicIds} />
      <div className="mt-6 grid gap-3 text-sm text-[var(--foreground)] sm:grid-cols-2"><p><span className="font-semibold text-[var(--ink-color)]">Description</span><br />{item.description || "No description provided."}</p><p><span className="font-semibold text-[var(--ink-color)]">Category</span><br />{item.category || "Uncategorized"}</p><p><span className="font-semibold text-[var(--ink-color)]">Condition notes</span><br />{item.conditionNotes || "No condition notes."}</p><p><span className="font-semibold text-[var(--ink-color)]">Maximum loan</span><br />{item.maxLoan}</p>
      </div>
      </div><section className="mt-5 rounded-3xl border border-[var(--primary-color)]/10 bg-white/80 p-5 shadow-sm sm:p-7"><h2 className="mb-5 text-2xl font-bold text-[var(--ink-color)]">Choose your dates</h2><ReservePicker itemId={item.id} booked={booked} isOwner={false} /></section>
    </main>
  );
}
