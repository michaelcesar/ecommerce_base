import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OutboundWebhookEvent } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
} from 'class-validator';

/** Cria/atualiza um webhook de saída. */
export class UpsertWebhookDto {
  @ApiProperty({ example: 'Slack #vendas' })
  @IsString()
  @MinLength(2)
  label!: string;

  @ApiProperty({ example: 'https://hooks.slack.com/services/…' })
  @IsUrl({ require_tld: false })
  url!: string;

  @ApiProperty({ enum: OutboundWebhookEvent })
  @IsEnum(OutboundWebhookEvent)
  event!: OutboundWebhookEvent;

  @ApiPropertyOptional({
    description:
      'Segredo HMAC. Se omitido na criação, geramos um aleatório (32 bytes).',
  })
  @IsString()
  @IsOptional()
  secret?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
