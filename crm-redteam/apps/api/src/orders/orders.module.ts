import { Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module';
import { OrdersController } from './orders.controller';

@Module({ imports: [RealtimeModule], controllers: [OrdersController] })
export class OrdersModule {}
