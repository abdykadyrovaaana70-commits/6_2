import { z } from 'zod';

export const createClientSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(5).max(40),
  telegram: z.string().max(80).optional(),
  whatsapp: z.string().max(40).optional(),
  notes: z.string().max(2000).optional(),
});
