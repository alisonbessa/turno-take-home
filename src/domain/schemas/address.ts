import { z } from "zod";

export const StateCode = z.enum([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
  "DC"
]);

export const Zip5 = z.string().regex(/^\d{5}$/, "ZIP must be 5 digits");

export const AddressSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    street1: z.string().min(3, "Street address must be at least 3 characters"),
    street2: z.string().optional().default(""),
    city: z.string().min(2, "City must be at least 2 characters"),
    state: StateCode,
    zip: Zip5,
    phone: z.string().optional(),
  })
  .transform((a) => ({
    ...a,
    name: a.name.trim().toUpperCase(),
    street1: a.street1.trim().toUpperCase(),
    street2: a.street2?.trim().toUpperCase() ?? "",
    city: a.city.trim().toUpperCase(),
  }));

export type Address = z.infer<typeof AddressSchema>;