import { z } from "zod";

export const idSchema = z.number().int().positive();
export const idsSchema = z.array(idSchema).min(1).max(100);

export const nameSchema = z.string().min(1).max(60).trim();
export const descriptionSchema = z.string().max(500).trim().transform((description) => description || null);
export const idParamSchema = z.string().min(1).max(999).trim();

export const joinCodeSchema = z.number().gte(10000000).lte(99999999);

export const preemptReasonSchema = z.string().min(1).max(300);

export const itemFiltersSchema = z.object({
  q: z.string().trim().max(100).optional(),
})
export type itemFilters = z.infer<typeof itemFiltersSchema>
