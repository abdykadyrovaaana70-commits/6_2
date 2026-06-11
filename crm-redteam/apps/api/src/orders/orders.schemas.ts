import { OrderStatus, PaymentMethod } from '@prisma/client';
import { z } from 'zod';

export const createOrderSchema = z.object({
  clientId: z.string().cuid(),
  carId: z.string().cuid().optional(),
  employeeId: z.string().cuid(),
  title: z.string().min(2).max(160),
  totalAmount: z.coerce.number().positive(),
  paymentMethod: z.nativeEnum(PaymentMethod).default('CASH'),
  partnerSharePct: z.coerce.number().min(0).max(100).default(50),
  employeeFeePct: z.coerce.number().min(0).max(100).default(0),
  notes: z.string().max(2000).optional(),
  items: z.array(z.object({ serviceId: z.string().cuid().optional(), name: z.string().min(2), quantity: z.coerce.number().int().positive(), unitPrice: z.coerce.number().positive() })).min(1),
});

export const statusSchema = z.object({ status: z.nativeEnum(OrderStatus) });
