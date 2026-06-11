import { Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';

@Module({ imports: [RealtimeModule], controllers: [FinanceController], providers: [FinanceService] })
export class FinanceModule {}
