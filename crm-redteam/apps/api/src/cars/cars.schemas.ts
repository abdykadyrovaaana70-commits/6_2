import { z } from 'zod';

export const brandSchema = z.object({ name: z.string().min(1).max(80), photoUrl: z.string().url().optional() });
export const carSchema = z.object({
  clientId: z.string().cuid(),
  generationId: z.string().cuid().optional(),
  vin: z.string().min(6).max(32).optional(),
  plateNumber: z.string().max(32).optional(),
  photoUrl: z.string().url().optional(),
  notes: z.string().max(2000).optional(),
});
export const serviceSchema = z.object({
  generationId: z.string().cuid(),
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  priceKgs: z.coerce.number().positive(),
});
