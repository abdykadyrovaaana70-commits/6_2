import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { Roles } from '../shared/auth.decorators';
import { createOrderSchema, statusSchema } from './orders.schemas';

@Controller({ path: 'orders', version: '1' })
export class OrdersController {
  constructor(private readonly prisma: PrismaService, private readonly realtime: RealtimeGateway) {}

  @Get()
  list(@Query('status') status?: any, @Query('clientId') clientId?: string) {
    return this.prisma.order.findMany({
      where: { deletedAt: null, status, clientId },
      include: { client: true, car: true, employee: { select: { id: true, name: true, role: true } }, items: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  @Post()
  @Roles(Role.MANAGER)
  create(@Body() body: unknown, @Req() req: any) {
    const dto = createOrderSchema.parse(body);
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          ...dto,
          items: { create: dto.items },
          activityLogs: { create: { message: 'Заказ создан', metadata: { actorId: req.user.sub } } },
        },
        include: { client: true, items: true },
      });
      await tx.auditLog.create({ data: { actorId: req.user.sub, action: 'order.create', entity: 'Order', entityId: order.id, payload: dto } });
      this.realtime.emit('orders.changed', order);
      return order;
    });
  }

  @Patch(':id/status')
  @Roles(Role.TECHNICIAN)
  updateStatus(@Param('id') id: string, @Body() body: unknown, @Req() req: any) {
    const { status } = statusSchema.parse(body);
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.update({ where: { id }, data: { status, completedAt: status === 'DONE' ? new Date() : undefined } });
      await tx.activityLog.create({ data: { orderId: id, message: `Статус изменен на ${status}`, metadata: { actorId: req.user.sub } } });
      await tx.auditLog.create({ data: { actorId: req.user.sub, action: 'order.status', entity: 'Order', entityId: id, payload: { status } } });
      this.realtime.emit('orders.changed', order);
      return order;
    });
  }
}
