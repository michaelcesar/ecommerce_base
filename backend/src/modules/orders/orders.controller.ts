import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { OrderStatus, UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateTrackingEventDto } from './dto/create-tracking-event.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Cria um pedido a partir do carrinho. Aceita convidados e autenticados.
   */
  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cria um pedido a partir do carrinho.' })
  create(@Body() dto: CreateOrderDto, @CurrentUser('id') userId?: string) {
    return this.ordersService.create(dto, userId);
  }

  /**
   * Lista os pedidos do cliente autenticado.
   */
  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN, UserRole.EDITOR)
  @Get('mine')
  @ApiOperation({ summary: 'Lista os pedidos do cliente autenticado.' })
  findMine(@CurrentUser('id') userId: string) {
    return this.ordersService.findByCustomer(userId);
  }

  /**
   * Detalha um pedido do cliente autenticado.
   */
  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN, UserRole.EDITOR)
  @Get('mine/:id')
  @ApiOperation({ summary: 'Detalha um pedido do cliente autenticado.' })
  findMineOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.ordersService.findOne(id, userId);
  }

  /**
   * Lista todos os pedidos (admin/editor), com paginação e filtro de status.
   */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get()
  @ApiOperation({ summary: 'Lista todos os pedidos (admin).' })
  @ApiQuery({ name: 'status', enum: OrderStatus, required: false })
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('status') status?: OrderStatus,
  ) {
    return this.ordersService.findAll({
      page: query.page,
      limit: query.limit,
      status,
    });
  }

  /**
   * Detalha qualquer pedido pelo ID (admin/editor).
   */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get(':id')
  @ApiOperation({ summary: 'Detalha um pedido pelo ID (admin).' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  /**
   * Atualiza status, código de rastreio e observações (admin/editor).
   */
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza status/rastreio de um pedido (admin).' })
  update(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return this.ordersService.update(id, dto);
  }

  /**
   * Linha do tempo pública: cliente vê o rastreio do próprio pedido; admin
   * vê de qualquer pedido. A regra de "próprio" é checada no `findOne`.
   */
  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER, UserRole.ADMIN, UserRole.EDITOR)
  @Get(':id/tracking')
  @ApiOperation({ summary: 'Linha do tempo de rastreio do pedido.' })
  async listTracking(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole,
  ) {
    const isAdmin = role === UserRole.ADMIN || role === UserRole.EDITOR;
    await this.ordersService.findOne(id, isAdmin ? undefined : userId);
    return this.ordersService.listTracking(id);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Post(':id/tracking')
  @ApiOperation({ summary: 'Adiciona um evento manual de rastreio (admin).' })
  addTracking(
    @Param('id') id: string,
    @Body() dto: CreateTrackingEventDto,
    @CurrentUser('id') authorId: string,
  ) {
    return this.ordersService.addTrackingEvent(id, dto, authorId);
  }
}
