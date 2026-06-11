import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../shared/auth.decorators';
import { createClientSchema } from './clients.schemas';

@Controller({ path: 'clients', version: '1' })
export class ClientsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@Query('q') q?: string) {
    return this.prisma.client.findMany({
      where: { deletedAt: null, OR: q ? [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }] : undefined },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
  }

  @Roles(Role.MANAGER)
  @Post()
  create(@Body() body: unknown, @Req() req: any) {
    const dto = createClientSchema.parse(body);
    return this.prisma.$transaction(async (tx) => {
      const client = await tx.client.create({ data: dto });
      await tx.auditLog.create({ data: { actorId: req.user.sub, action: 'client.create', entity: 'Client', entityId: client.id, payload: dto } });
      return client;
    });
  }
}
