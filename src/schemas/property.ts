import { z } from "zod";

export const propertySchema = z.object({
  title: z.string().min(5),
  address: z.string().min(5),
  property_type: z.enum(["single-family", "condo", "townhouse"]),
  price: z.number().positive(),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().min(0),
  sqft: z.number().int().positive(),
  image_url: z.string().nullable().optional(),
  image_alt: z.string().nullable().optional(),
}).strict();