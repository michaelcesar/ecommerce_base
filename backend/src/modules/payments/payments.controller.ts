import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Public()
  @Get('availability')
  @ApiOperation({ summary: 'Indica se o PIX está habilitado.' })
  availability() {
    return { pix: this.paymentsService.isPixAvailable() };
  }

  @Public()
  @Post('pix/:orderId')
  @ApiOperation({ summary: 'Gera QR code PIX para um pedido.' })
  createPix(@Param('orderId') orderId: string) {
    return this.paymentsService.createPix(orderId);
  }

  @Public()
  @Post('mp/webhook')
  @ApiOperation({ summary: 'Webhook do Mercado Pago (status do PIX).' })
  webhook(@Body() body: unknown) {
    return this.paymentsService.handleWebhook(body);
  }
}
