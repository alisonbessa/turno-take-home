import { z } from "zod";

export const ParcelSchema = z.object({
  weightOz: z.coerce.number().gt(0, "Weight (oz) must be greater than 0"),
  lengthIn: z.coerce.number().gt(0, "Length (in) must be greater than 0"),
  widthIn: z.coerce.number().gt(0, "Width (in) must be greater than 0"),
  heightIn: z.coerce.number().gt(0, "Height (in) must be greater than 0"),
});

export type Parcel = z.infer<typeof ParcelSchema>;