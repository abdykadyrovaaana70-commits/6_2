import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { incomeSchema } from './finance.schemas';
import { z } from 'zod';

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService, private readonly realtime: RealtimeGateway) {}

  calculate(amount: number, partnerSharePct: number, employeeFeePct: number) {
    const partnerShare = amount * (partnerSharePct / 100);
    const ourShare = amount - partnerShare;
    const employeeFee = amount * (employeeFeePct / 100);
    const netProfit = ourShare - employeeFee;
    return { ourShare, partnerShare, employeeFee, netProfit };
  }

  async createIncome(dto: z.infer<typeof incomeSchema>, actorId: string) {
    const split = this.calculate(dto.amount * dto.exchangeRateKgs, dto.partnerSharePct, dto.employeeFeePct);
    return this.prisma.$transaction(async (tx) => {
      const income = await tx.income.create({ data: { ...dto, ...split } });
      await tx.order.update({ where: { id: dto.orderId }, data: { partnerSharePct: dto.partnerSharePct, employeeFeePct: dto.employeeFeePct } });
      await tx.payout.createMany({
        data: [
          { orderId: dto.orderId, incomeId: income.id, recipient: Role.PARTNER, amount: split.partnerShare },
          { orderId: dto.orderId, incomeId: income.id, recipient: 'EMPLOYEE_COMMISSION', amount: split.employeeFee },
        ],
      });
      await tx.auditLog.create({ data: { actorId, action: 'income.create', entity: 'Income', entityId: income.id, payload: dto } });
      this.realtime.emit('finance.changed', income);
      return income;
    });
  }
}
