import { z } from "zod";
import { AddressSchema } from "./address";

export const RateSchema = z.object({
  id: z.string(),
  carrier: z.literal("USPS"),
  service: z.string(),
  amount: z.number().nonnegative(),
  currency: z.literal("USD"),
  deliveryDays: z.number().int().positive().nullable().optional(),
  estDeliveryDate: z.string().datetime().nullable().optional(),
});

export const ShipmentSummarySchema = z.object({
  shipmentId: z.string(),
  from: AddressSchema,
  to: AddressSchema,
  rates: z.array(RateSchema).min(1, "No USPS rates found"),
});

export type Rate = z.infer<typeof RateSchema>;
export type ShipmentSummary = z.infer<typeof ShipmentSummarySchema>;