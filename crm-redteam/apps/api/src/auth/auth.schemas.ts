import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email().max(190),
  password: z.string().min(8).max(200),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(20),
});

export type LoginDto = z.infer<typeof loginSchema>;
