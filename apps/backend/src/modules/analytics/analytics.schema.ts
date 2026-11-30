import { z } from "zod";
import { ANALYTICS_RANGE_DAYS } from "@redactle/shared";

export const AnalyticsQuerySchema = z.object({
  days: z.coerce
    .number()
    .int()
    .default(30)
    .refine((value) => (ANALYTICS_RANGE_DAYS as readonly number[]).includes(value), {
      message: "days must be one of 1, 7, 30, 90",
    }),
  // Demo (crowd) accounts are excluded unless explicitly requested.
  includeDemo: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});
