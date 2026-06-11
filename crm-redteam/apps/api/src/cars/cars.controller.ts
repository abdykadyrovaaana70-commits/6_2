import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../shared/auth.decorators';
import { brandSchema, carSchema, serviceSchema } from './cars.schemas';

@Controller({ path: 'cars', version: '1' })
export class CarsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@Query('brand') brand?: string, @Query('clientId') clientId?: string) {
    return this.prisma.car.findMany({
      where: { deletedAt: null, clientId, generation: brand ? { model: { brand: { name: { equals: brand, mode: 'insensitive' } } } } : undefined },
      include: { client: true, generation: { include: { model: { include: { brand: true } } } } },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
  }

  @Post('brands')
  @Roles(Role.MANAGER)
  createBrand(@Body() body: unknown) {
    return this.prisma.carBrand.create({ data: brandSchema.parse(body) });
  }

  @Post('services')
  @Roles(Role.MANAGER)
  createService(@Body() body: unknown) {
    return this.prisma.carService.create({ data: serviceSchema.parse(body) });
  }

  @Post()
  @Roles(Role.MANAGER)
  create(@Body() body: unknown, @Req() req: any) {
    const dto = carSchema.parse(body);
    return this.prisma.$transaction(async (tx) => {
      const car = await tx.car.create({ data: dto });
      await tx.auditLog.create({ data: { actorId: req.user.sub, action: 'car.create', entity: 'Car', entityId: car.id, payload: dto } });
      return car;
    });
  }
}
