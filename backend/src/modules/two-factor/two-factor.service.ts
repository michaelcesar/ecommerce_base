import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as otplib from 'otplib';
import * as QRCode from 'qrcode';

import { PrismaService } from '../../common/prisma/prisma.service';

const totp = new otplib.TOTP({
  algorithm: 'sha1',
  digits: 6,
  period: 30,
  issuer: 'Ecommerce',
  crypto: new otplib.NobleCryptoPlugin(),
  base32: new otplib.ScureBase32Plugin(),
});

export interface SetupPayload {
  /** Segredo base32 (mostre uma vez para o admin guardar como backup). */
  secret: string;
  /** URI `otpauth://` para apps autenticadores. */
  otpauthUri: string;
  /** Data URL base64 do QR code para escanear no app. */
  qrCodeDataUrl: string;
}

/**
 * Two-factor authentication (TOTP) para administradores.
 *
 * Fluxo: admin pede `setup` → guarda segredo provisório no banco com
 * `twoFactorEnabled = false` e mostra QR para escanear → admin confirma
 * com um código válido em `confirm` → `twoFactorEnabled = true`. Login com
 * 2FA ativo passa a exigir o código em `AuthService.login` (que delega
 * para `assertToken`).
 *
 * Importante: não há "recovery codes" implementado aqui — se admin perder
 * o app, outro admin precisa desativar via banco/CLI.
 */
@Injectable()
export class TwoFactorService {
  constructor(private readonly prisma: PrismaService) {}

  /** Gera segredo e QR code para o admin escanear no autenticador. */
  async setup(userId: string): Promise<SetupPayload> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    const secret = totp.generateSecret();
    const otpauthUri = totp.toURI({
      label: user.email,
      issuer: 'Ecommerce',
      secret,
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: secret, twoFactorEnabled: false },
    });

    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUri);
    return { secret, otpauthUri, qrCodeDataUrl };
  }

  /** Confirma o setup verificando um código válido. */
  async confirm(userId: string, token: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret) {
      throw new BadRequestException('Faça o setup do 2FA primeiro.');
    }
    if (!(await this.check(token, user.twoFactorSecret))) {
      throw new BadRequestException('Código inválido.');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
    });
  }

  /** Desativa o 2FA (admin pode escolher voltar a 1FA). */
  async disable(userId: string, token: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret || !user.twoFactorEnabled) return;
    if (!(await this.check(token, user.twoFactorSecret))) {
      throw new BadRequestException('Código inválido.');
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: null, twoFactorEnabled: false },
    });
  }

  /**
   * Chamado pelo `AuthService.login` quando o usuário tem 2FA ativo.
   *
   * @param userId - Usuário tentando autenticar.
   * @param token  - Código TOTP recebido no login.
   * @throws BadRequestException Quando o token é inválido/ausente.
   */
  async assertToken(userId: string, token: string | undefined): Promise<void> {
    if (!token) {
      throw new BadRequestException('Informe o código do autenticador (2FA).');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.twoFactorSecret) return;
    if (!(await this.check(token, user.twoFactorSecret))) {
      throw new BadRequestException('Código 2FA inválido.');
    }
  }

  /** Verifica um token TOTP contra o segredo aceitando uma janela ±30s. */
  private async check(token: string, secret: string): Promise<boolean> {
    const result = await totp.verify(token, {
      secret,
      epochTolerance: 30,
    });
    return result.valid;
  }
}
