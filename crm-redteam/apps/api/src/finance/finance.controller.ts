import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../shared/auth.decorators';
import { FinanceService } from './finance.service';
import { expenseSchema, incomeSchema } from './finance.schemas';

@Controller({ path: 'finance', version: '1' })
@Roles(Role.ACCOUNTANT)
export class FinanceController {
  constructor(private readonly finance: FinanceService, private readonly prisma: PrismaService) {}

  @Get('incomes')
  incomes() {
    return this.prisma.income.findMany({ where: { deletedAt: null }, include: { order: { include: { client: true } } }, orderBy: { createdAt: 'desc' }, take: 200 });
  }

  @Post('incomes')
  createIncome(@Body() body: unknown, @Req() req: any) {
    return this.finance.createIncome(incomeSchema.parse(body), req.user.sub);
  }

  @Get('expenses')
  expenses() {
    return this.prisma.expense.findMany({ where: { deletedAt: null }, orderBy: { spentAt: 'desc' }, take: 200 });
  }

  @Post('expenses')
  createExpense(@Body() body: unknown, @Req() req: any) {
    const dto = expenseSchema.parse(body);
    return this.prisma.$transaction(async (tx) => {
      const expense = await tx.expense.create({ data: dto });
      await tx.auditLog.create({ data: { actorId: req.user.sub, action: 'expense.create', entity: 'Expense', entityId: expense.id, payload: dto } });
      return expense;
    });
  }
}
