import z from "zod";
import { Currency } from "@/features/currency/models/Currency";

export const filterSchema = z.object({
  country: z.object({
    id: z.number(),
    name: z.string(),
    currency: z.instanceof(Currency).optional()
  }).nullable(),

  category: z.enum(["overall", "kpa", "strategic_output", "measure"]),

  strategic_output: z.object({
    id: z.number(),
    name: z.string(),
    numbering: z.string().optional()
  }).nullable(),

  measure: z.object({
    id: z.number(),
    name: z.string(),
    numbering: z.string().optional()
  }).nullable(),
});
