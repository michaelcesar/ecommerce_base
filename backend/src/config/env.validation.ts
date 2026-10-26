import { z } from 'zod';

/**
 * Esquema de validação das variáveis de ambiente da API.
 *
 * O contrato é validado uma única vez, no boot da aplicação. Qualquer variável
 * ausente ou malformada interrompe a inicialização com uma mensagem clara,
 * evitando que o serviço suba em estado inconsistente ("fail fast").
 */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),

  DATABASE_URL: z.string().url(),

  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_TTL: z.string().default('900s'),
  JWT_REFRESH_TTL: z.string().default('7d'),

  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().int().positive().default(9000),
  MINIO_USE_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  MINIO_ACCESS_KEY: z.string(),
  MINIO_SECRET_KEY: z.string(),
  MINIO_BUCKET: z.string().default('ecommerce-base'),
  MINIO_PUBLIC_URL: z.string().url(),

  RESERVATION_TTL_HOURS: z.coerce.number().int().positive().default(48),

  /**
   * Token Bearer do Melhor Envio (https://docs.melhorenvio.com.br/).
   * Vazio → backend usa o provider mock (frete por peso, sem chamada externa).
   */
  MELHOR_ENVIO_TOKEN: z.string().optional(),
  /**
   * `true` aponta a integração para sandbox.melhorenvio.com.br (testes);
   * `false` aponta para melhorenvio.com.br (produção).
   */
  MELHOR_ENVIO_SANDBOX: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),

  /**
   * Configuração SMTP para e-mails transacionais. Sem `SMTP_HOST`, o
   * `MailService` apenas loga (no-op) — útil em dev.
   */
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().default('E-commerce <no-reply@example.com>'),

  /** URL pública da vitrine (para links em e-mails). */
  STORE_URL: z.string().default('http://localhost:3000'),

  /**
   * Credenciais do Mercado Pago para PIX. Sem `MP_ACCESS_TOKEN`, o módulo
   * `payments` recusa a criação de pagamento com 503.
   */
  MP_ACCESS_TOKEN: z.string().optional(),
});

/**
 * Tipo derivado do esquema, já com coerções aplicadas (ex.: `PORT` como
 * `number`). É a fonte única de verdade para o formato do ambiente.
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Valida o objeto de ambiente cru recebido do `process.env`.
 *
 * Usada como `validate` do `ConfigModule`. Em caso de falha, agrega todos os
 * erros em uma única exceção legível.
 *
 * @param config - Mapa cru de variáveis de ambiente.
 * @returns Ambiente validado e tipado.
 * @throws Error quando uma ou mais variáveis violam o esquema.
 */
export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Variáveis de ambiente inválidas:\n${issues}`);
  }

  return parsed.data;
}
