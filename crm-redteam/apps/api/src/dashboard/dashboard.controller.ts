import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller({ path: 'dashboard', version: '1' })
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async dashboard() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);
    const [incomes, expenses, orders, latestOrders, brands] = await Promise.all([
      this.prisma.income.findMany({ where: { deletedAt: null } }),
      this.prisma.expense.findMany({ where: { deletedAt: null } }),
      this.prisma.order.groupBy({ by: ['status'], _count: true, where: { deletedAt: null } }),
      this.prisma.order.findMany({ where: { deletedAt: null }, include: { client: true, employee: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 8 }),
      this.prisma.carBrand.findMany({ where: { deletedAt: null }, include: { models: { include: { generations: { include: { cars: { include: { orders: { include: { incomes: true } } } } } } } } } }),
    ]);
    const totalIncome = incomes.reduce((sum, row) => sum + Number(row.amount) * Number(row.exchangeRateKgs), 0);
    const totalExpense = expenses.reduce((sum, row) => sum + Number(row.amount) * Number(row.exchangeRateKgs), 0);
    const todayIncome = incomes.filter((x) => x.createdAt >= startOfToday).reduce((sum, row) => sum + Number(row.amount) * Number(row.exchangeRateKgs), 0);
    const monthIncome = incomes.filter((x) => x.createdAt >= startOfMonth).reduce((sum, row) => sum + Number(row.amount) * Number(row.exchangeRateKgs), 0);
    const brandProfit = brands.map((brand) => ({
      name: brand.name,
      profit: brand.models.flatMap((m) => m.generations).flatMap((g) => g.cars).flatMap((c) => c.orders).flatMap((o) => o.incomes).reduce((sum, i) => sum + Number(i.netProfit), 0),
    })).sort((a, b) => b.profit - a.profit).slice(0, 5);
    return {
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      todayIncome,
      monthIncome,
      orderCount: latestOrders.length,
      orderStatuses: orders,
      latestOrders,
      brandProfit,
      notifications: [{ id: 'finance-review', title: 'Проверьте невыплаченные партнерские доли', level: 'warning' }],
      employeeKpi: latestOrders.map((order) => ({ name: order.employee.name, value: Number(order.totalAmount) })),
    };
  }
}
