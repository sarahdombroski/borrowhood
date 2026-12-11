import { Reservation } from "@/app/generated/prisma/client";
import { z } from "zod";
import { MAX_ITEM_PHOTOS } from "../item-photos";

const photoPublicIds = z.array(z.string().min(1).max(255))
  .max(MAX_ITEM_PHOTOS)
  .refine((ids) => new Set(ids).size === ids.length, "Duplicate photos are not allowed");

export const createItemSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60, "Max 60 characters"),
  description: z.string().trim().max(250).optional(),
  conditionNotes: z.string().trim().max(250).optional(),
  category: z.string().trim().max(40).optional(),
  replacementValue: z.string().trim().max(250).optional(),
  photoPublicIds: photoPublicIds.default([]),
});

export const updateItemSchema = createItemSchema.extend({
  photoPublicIds: photoPublicIds.optional(),
  expectedUpdatedAt: z.coerce.date(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

export const ReserveInput = z
  .object({
    itemId: z.number().int().positive(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date()
  }).refine((d) => d.endDate > d.startDate, {
    message: "End must be after start",
    path: ["endDate"],
  }).refine((d) => d.startDate.getTime() > Date.now() - 60_000, {
    message: "Start can't be in the past",
    path: ["startDate"],
});

export type ReserveResult =
  | { ok: true; reservation: Reservation }
  | { ok: false; error: "INVALID_INPUT" | "NOT_FOUND" | "OWN_ITEM" | "TOO_LONG" | "ALREADY_BOOKED" | "NOT_OWNER" };
