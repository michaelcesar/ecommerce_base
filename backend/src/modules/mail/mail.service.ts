import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

import type { Env } from '../../config/env.validation';

interface SendMailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Serviço de e-mail transacional.
 *
 * Resolve a configuração SMTP no boot. Se `SMTP_HOST` estiver vazio, opera
 * em modo **log-only** — os e-mails aparecem no log do servidor sem
 * efetivamente sair, o que é o comportamento desejado em dev/teste.
 *
 * Os templates HTML são strings inline (sem engine externa): a tipografia é
 * neutra, alinhada à identidade da marca, e o conteúdo é gerado por
 * helpers (`@link orderConfirmationEmail`, etc.) em [`templates.ts`].
 */
@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private from = '';

  constructor(private readonly config: ConfigService<Env, true>) {}

  onModuleInit(): void {
    const host = this.config.get('SMTP_HOST', { infer: true });
    this.from = this.config.get('MAIL_FROM', { infer: true });
    if (!host) {
      this.logger.warn(
        'SMTP_HOST não configurado — e-mails serão apenas logados.',
      );
      return;
    }
    this.transporter = nodemailer.createTransport({
      host,
      port: this.config.get('SMTP_PORT', { infer: true }),
      secure: false,
      auth: {
        user: this.config.get('SMTP_USER', { infer: true }),
        pass: this.config.get('SMTP_PASS', { infer: true }),
      },
    });
  }

  /**
   * Envia um e-mail. Em modo log-only, apenas registra o subject + destino.
   * Erros de envio são logados e suprimidos para não derrubar o fluxo de
   * negócio (não vamos cancelar um pedido porque o SMTP caiu).
   */
  async send({ to, subject, html, text }: SendMailParams): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`[log-only] ${subject} → ${to}`);
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.from,
        to,
        subject,
        html,
        text,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar "${subject}" → ${to}: ${message}`);
    }
  }

  /**
   * Envia em background (fire-and-forget seguro).
   *
   * Wrapper para o caso comum de "quero notificar mas não bloquear/cancelar
   * o fluxo de negócio se o SMTP falhar". Internamente, `send` já engole
   * erros — este método adiciona uma rede de segurança extra para qualquer
   * exceção lançada antes do try interno (ex.: parâmetros malformados).
   */
  fireAndForget(params: SendMailParams): void {
    this.send(params).catch((error) => {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha inesperada no envio em background: ${message}`);
    });
  }
}
