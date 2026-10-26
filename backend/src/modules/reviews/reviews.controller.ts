import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateReviewDto } from './dto/create-review.dto';
import { ListReviewsQueryDto } from './dto/list-reviews-query.dto';
import { ModerateReviewDto } from './dto/moderate-review.dto';
import { ReviewsService } from './reviews.service';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get('product/:productId')
  @ApiOperation({ summary: 'Lista avaliações aprovadas de um produto.' })
  listApproved(@Param('productId') productId: string) {
    return this.reviewsService.listApproved(productId);
  }

  @Public()
  @Get('product/:productId/summary')
  @ApiOperation({ summary: 'Resumo agregado (média + buckets).' })
  summary(@Param('productId') productId: string) {
    return this.reviewsService.summary(productId);
  }

  @Public()
  @Post()
  @ApiOperation({ summary: 'Cria uma avaliação (vai para moderação).' })
  create(@Body() dto: CreateReviewDto, @CurrentUser('id') customerId?: string) {
    return this.reviewsService.create(dto, customerId);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Get()
  @ApiOperation({ summary: 'Lista avaliações para moderação.' })
  listForModeration(@Query() query: ListReviewsQueryDto) {
    return this.reviewsService.listAdmin(query, query.status);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  @Patch(':id')
  @ApiOperation({ summary: 'Aprovar ou rejeitar uma avaliação.' })
  moderate(@Param('id') id: string, @Body() dto: ModerateReviewDto) {
    return this.reviewsService.moderate(id, dto);
  }

  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma avaliação.' })
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
