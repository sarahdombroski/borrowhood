"use client";
import "react-day-picker/style.css";
import { useState, useTransition } from "react";
import { DateRange, DayPicker } from "react-day-picker";
import { reserveItem } from "../(app)/items/actions";
import { useRouter } from "next/navigation";
import { useOnlineStatus } from "@/lib/use-online-status";
import toast from "react-hot-toast";

type Booked = { 
  startDate: Date;
  endDate: Date;
}

export function ReservePicker({ itemId, booked, isOwner }: { itemId: number; booked: Booked[], isOwner: boolean }) {
  const [range, setRange] = useState<DateRange | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const bookedMatchers = booked.map((b) => ({
    from: b.startDate,
    to: new Date(b.endDate.getTime() - 86_400_000),
  }));

  const online = useOnlineStatus();

  function submit() {
    if (!online) {
      setError("You're offine, Reconnect to reserve.");
      return;
    }
    if (!range?.from || !range?.to) return;

    const start = new Date(range.from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(range.to);
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() + 1);

    startTransition(async () => {
      try {
        const result = await reserveItem({
          itemId,
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });
        if (result.ok) {
          setRange(undefined);
          setError(null);
          toast.success(isOwner ? "Item blocked off" : "Reservation requested");
          router.push("../../reservations");
        } else {
          setError(messages[result.error]);
          toast.error(messages[result.error]);
        }
      } catch {
        setError("Couldn't reach the server. Check your connection and try again.");
        toast.error("Couldn't reach the server. Check your connection and try again.");
      }
    });
  }

  return (
    <div>
      <DayPicker 
        mode="range"
        selected={range}
        onSelect={setRange}
        disabled={[{ before: new Date() }, ...bookedMatchers]}
        excludeDisabled
        modifiers={{ booked: bookedMatchers }}
        modifiersClassNames={{ booked: "line-through opacity-50" }}
      />
      {range?.from && range?.to && (
        <p>{range.from.toLocaleDateString()} to {range.to.toLocaleDateString()}</p>
      )}
      {error && <p role="alert">{error}</p>}
      <button onClick={submit} disabled={!online || isPending || !range?.from || !range?.to}>
        {!online ? "You're offline"
          : isPending
            ? "Reserving..."
            : isOwner
              ? "Black Out"
              : "Reserve"
        }
      </button>
    </div>
  );
}

const messages = {
  INVALID_INPUT: "Those dates aren't valid.",
  NOT_FOUND: "Item not found.",
  OWN_ITEM: "You can't reserve your own item.",
  TOO_LONG: "That's longer than the owner allows.",
  ALREADY_BOOKED: "Someone just booked those dates. Pick another range.",
  NOT_OWNER: "You do not own this item, so you cannot black it out."
} as const;
