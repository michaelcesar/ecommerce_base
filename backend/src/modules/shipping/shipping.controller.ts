import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { QuoteShippingDto } from './dto/quote-shipping.dto';
import { ShippingService } from './shipping.service';

@ApiTags('shipping')
@Controller('shipping')
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Public()
  @Post('quote')
  @ApiOperation({
    summary: 'Calcula opções de frete para o carrinho.',
  })
  quote(@Body() dto: QuoteShippingDto) {
    return this.shippingService.quote(dto);
  }

  /**
   * Webhook do Melhor Envio para atualizações de rastreio em tempo real.
   *
   * MEnvio envia eventos do tipo `{ event, data: { id, status, … } }`
   * sempre que o status de uma postagem muda. Aqui mapeamos o `id` para
   * o pedido associado (via `Order.shippingService` + busca por código de
   * rastreio salvo no `trackingCode`) e registramos um evento na timeline.
   */
  @Public()
  @Post('webhook/melhor-envio')
  @ApiOperation({ summary: 'Webhook do Melhor Envio (atualiza rastreio).' })
  handleMelhorEnvioWebhook(@Body() body: unknown) {
    return this.shippingService.handleMelhorEnvioWebhook(body);
  }
}
