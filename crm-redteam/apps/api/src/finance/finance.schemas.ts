import { Currency, PaymentMethod } from '@prisma/client';
import { z } from 'zod';

export const incomeSchema = z.object({
  orderId: z.string().cuid(),
  amount: z.coerce.number().positive(),
  currency: z.nativeEnum(Currency).default('KGS'),
  paymentMethod: z.nativeEnum(PaymentMethod).default('CASH'),
  partnerSharePct: z.coerce.number().min(0).max(100).default(50),
  employeeFeePct: z.coerce.number().min(0).max(100).default(0),
  exchangeRateKgs: z.coerce.number().positive().default(1),
  comment: z.string().max(1000).optional(),
});

export const expenseSchema = z.object({
  category: z.string().min(2).max(80),
  amount: z.coerce.number().positive(),
  currency: z.nativeEnum(Currency).default('KGS'),
  exchangeRateKgs: z.coerce.number().positive().default(1),
  comment: z.string().max(1000).optional(),
  spentAt: z.coerce.date().optional(),
});
