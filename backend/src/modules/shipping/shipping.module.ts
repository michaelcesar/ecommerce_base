import { Module } from '@nestjs/common';

import { SettingsModule } from '../settings/settings.module';
import { MelhorEnvioProvider } from './providers/melhor-envio.provider';
import { MockShippingProvider } from './providers/mock.provider';
import { ShippingController } from './shipping.controller';
import { ShippingService } from './shipping.service';

@Module({
  imports: [SettingsModule],
  controllers: [ShippingController],
  providers: [ShippingService, MelhorEnvioProvider, MockShippingProvider],
  exports: [ShippingService],
})
export class ShippingModule {}
