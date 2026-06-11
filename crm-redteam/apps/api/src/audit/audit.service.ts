import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}
  write(input: { actorId?: string; action: string; entity: string; entityId?: string; ip?: string; payload?: unknown }) {
    return this.prisma.auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        ip: input.ip,
        payload: input.payload as Prisma.InputJsonValue,
      },
    });
  }
}
