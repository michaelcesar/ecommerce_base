import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { CouponsModule } from '../coupons/coupons.module';
import { StockMovementsModule } from '../stock-movements/stock-movements.module';
import { OrdersController } from './orders.controller';
import { OrdersScheduler } from './orders.scheduler';
import { OrdersService } from './orders.service';

@Module({
  imports: [ScheduleModule.forRoot(), CouponsModule, StockMovementsModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersScheduler],
  exports: [OrdersService],
})
export class OrdersModule {}
