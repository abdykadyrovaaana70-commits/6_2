import { Controller, Get, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../shared/auth.decorators';

@Controller({ path: 'audit', version: '1' })
@Roles(Role.ADMIN)
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}
  @Get()
  list(@Query('take') take = '50') {
    return this.prisma.auditLog.findMany({ take: Math.min(Number(take) || 50, 200), orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true, email: true } } } });
  }
}
