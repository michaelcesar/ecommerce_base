import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { randomBytes } from 'crypto';

import type { Env } from '../../config/env.validation';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { passwordResetEmail } from '../mail/templates';

/** TTL do token de reset (1 hora). */
const TOKEN_TTL_MS = 60 * 60 * 1000;

/**
 * Fluxo de recuperação de senha por e-mail.
 *
 * 1. Cliente pede pelo e-mail → geramos um token aleatório (32 bytes),
 *    guardamos o **hash Argon2** no banco e enviamos o token cru por
 *    e-mail. **Nunca** revelamos se o e-mail existe (resposta uniforme),
 *    para não vazar a base.
 * 2. Cliente abre o link `/recuperar-senha/<token>` → confirma com nova
 *    senha. Validamos o hash, marcamos como consumido e atualizamos a
 *    senha do usuário.
 *
 * Tokens consumidos ou expirados são recusados; uma limpeza posterior
 * pode rodar via cron (fora de escopo).
 */
@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Inicia o reset: gera token e envia e-mail (silencioso se e-mail inexistente). */
  async request(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (!user) {
      this.logger.log(
        `Pedido de reset para e-mail desconhecido (${email}) — ignorado.`,
      );
      return;
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = await argon2.hash(token);
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });

    const storeUrl = this.config.get('STORE_URL', { infer: true });
    const resetUrl = `${storeUrl}/recuperar-senha/${token}`;
    const composed = passwordResetEmail({ name: user.name, resetUrl });
    await this.mail.send({ to: user.email, ...composed });
  }

  /**
   * Conclui o reset trocando a senha.
   *
   * Para validar o token, comparamos contra **todos** os tokens não
   * expirados/consumidos do usuário (não temos como descobrir o user só
   * do token cru). Em prática o conjunto é pequeno; se virar gargalo,
   * codifica-se o `userId` no próprio token (mas isso vaza informação).
   *
   * @throws BadRequestException Quando o token é inválido ou expirou.
   */
  async confirm(token: string, newPassword: string): Promise<void> {
    if (newPassword.length < 8) {
      throw new BadRequestException('A nova senha precisa ter 8+ caracteres.');
    }
    const candidates = await this.prisma.passwordResetToken.findMany({
      where: { consumedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    for (const candidate of candidates) {
      const matches = await argon2.verify(candidate.tokenHash, token);
      if (!matches) continue;
      const passwordHash = await argon2.hash(newPassword);
      await this.prisma.$transaction([
        this.prisma.user.update({
          where: { id: candidate.userId },
          data: { passwordHash },
        }),
        this.prisma.passwordResetToken.update({
          where: { id: candidate.id },
          data: { consumedAt: new Date() },
        }),
      ]);
      return;
    }

    throw new BadRequestException('Link inválido ou expirado.');
  }
}
