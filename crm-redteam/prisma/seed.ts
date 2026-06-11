import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { email: 'owner@redteam.local' },
    update: {},
    create: {
      email: 'owner@redteam.local',
      name: 'RedTeam Owner',
      role: Role.OWNER,
      passwordHash: await bcrypt.hash('ChangeMe!2026', 12),
    },
  });

  const client = await prisma.client.upsert({
    where: { id: 'seed-client-bektur' },
    update: {},
    create: {
      id: 'seed-client-bektur',
      name: 'Бектур Алиев',
      phone: '+996700111222',
      telegram: 'bektur_auto',
      whatsapp: '+996700111222',
      notes: 'Предпочитает запись через Telegram.',
    },
  });

  const brand = await prisma.carBrand.upsert({
    where: { name: 'BYD' },
    update: {},
    create: { name: 'BYD', photoUrl: '/cars/byd.jpg' },
  });
  const model = await prisma.carModel.upsert({
    where: { brandId_name: { brandId: brand.id, name: 'Leopard 8' } },
    update: {},
    create: { brandId: brand.id, name: 'Leopard 8' },
  });
  const generation = await prisma.carGeneration.create({
    data: { modelId: model.id, name: '2024+', fromYear: 2024 },
  });
  const service = await prisma.carService.create({
    data: { generationId: generation.id, name: 'Русификация мультимедиа', priceKgs: 25000 },
  });
  const car = await prisma.car.create({
    data: {
      clientId: client.id,
      generationId: generation.id,
      vin: 'LGBR4DE48RD000001',
      plateNumber: '01KG001AA',
      notes: 'Не сбрасывать пользовательские профили.',
    },
  });
  const order = await prisma.order.create({
    data: {
      clientId: client.id,
      carId: car.id,
      employeeId: owner.id,
      title: 'BYD Leopard 8: русификация',
      totalAmount: 40000,
      partnerSharePct: 50,
      employeeFeePct: 5,
      items: { create: [{ serviceId: service.id, name: service.name, quantity: 1, unitPrice: 25000 }] },
      activityLogs: { create: [{ message: 'Заказ создан из seed данных' }] },
    },
  });
  await prisma.income.create({
    data: {
      orderId: order.id,
      amount: 40000,
      currency: 'KGS',
      paymentMethod: 'CASH',
      ourShare: 20000,
      partnerShare: 20000,
      employeeFee: 2000,
      netProfit: 18000,
      comment: 'Стартовая сделка для проверки финансового контура.',
    },
  });
}

main().finally(async () => prisma.$disconnect());
