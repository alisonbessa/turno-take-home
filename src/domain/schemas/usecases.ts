import { z } from "zod";
import { AddressSchema } from "./address";
import { ParcelSchema } from "./parcel";
import { ShipmentSummarySchema } from "./shipment";

export const CreateShipmentInput = z.object({
  from: AddressSchema,
  to: AddressSchema,
  parcel: ParcelSchema,
});
export type CreateShipmentInput = z.infer<typeof CreateShipmentInput>;

export const CreateShipmentOutput = ShipmentSummarySchema;
export type CreateShipmentOutput = z.infer<typeof CreateShipmentOutput>;

export const BuyLabelInput = z.object({
  shipmentId: z.string(),
  rateId: z.string(),
  labelFormat: z.enum(["PDF", "PNG"]).default("PDF"),
});
export type BuyLabelInput = z.infer<typeof BuyLabelInput>;

export const BuyLabelOutput = z.object({
  shipmentId: z.string(),
  rateId: z.string(),
  trackingCode: z.string(),
  labelUrl: z.string().url("Invalid URL format"),
  labelFormat: z.enum(["PDF", "PNG"]),
});
export type BuyLabelOutput = z.infer<typeof BuyLabelOutput>;