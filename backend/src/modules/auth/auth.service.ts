import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';

import { PrismaService } from '../../common/prisma/prisma.service';
import { AppConfigService } from '../../config/app-config.service';

import { AuthResponse, AuthUserView } from './dto/auth-response';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { JwtPayload, RefreshTokenPayload } from './types/jwt-payload';

/**
 * Serviço de autenticação e gestão de sessão.
 *
 * Responsável por registro de clientes, login por credenciais, emissão e
 * rotação de tokens (access + refresh) e revogação de sessão. As senhas são
 * protegidas com Argon2id e os refresh tokens são persistidos como hash,
 * permitindo rotação e revogação seguras.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: AppConfigService,
  ) {}

  /**
   * Registra uma nova conta de cliente (papel CUSTOMER) e já a autentica.
   *
   * @param dto - Nome, e-mail e senha do novo usuário.
   * @returns Par de tokens e o perfil criado.
   * @throws ConflictException quando o e-mail já está em uso.
   */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Já existe uma conta com este e-mail.');
    }

    const passwordHash = await argon2.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: UserRole.CUSTOMER,
      },
    });

    return this.buildAuthResponse(user);
  }

  /**
   * Autentica um usuário por e-mail e senha.
   *
   * Por segurança, credenciais inválidas e conta inexistente/inativa retornam
   * a mesma mensagem genérica, evitando enumeração.
   *
   * @param dto - Credenciais de acesso.
   * @returns Par de tokens e o perfil autenticado.
   * @throws UnauthorizedException quando as credenciais são inválidas.
   */
  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    const invalid = new UnauthorizedException('Credenciais inválidas.');

    if (!user || !user.isActive) {
      throw invalid;
    }

    const passwordMatches = await argon2.verify(
      user.passwordHash,
      dto.password,
    );
    if (!passwordMatches) {
      throw invalid;
    }

    return this.buildAuthResponse(user);
  }

  /**
   * Renova a sessão a partir de um refresh token, com rotação.
   *
   * Valida a assinatura, confere o registro persistido (não revogado, não
   * expirado e correspondente ao hash), revoga o token usado e emite um novo
   * par. A detecção de reuso (token já revogado) revoga todas as sessões do
   * usuário como medida defensiva.
   *
   * @param refreshToken - Refresh token apresentado pelo cliente.
   * @returns Novo par de tokens e o perfil do usuário.
   * @throws UnauthorizedException quando o token é inválido, expirado ou revogado.
   */
  async refresh(refreshToken: string): Promise<AuthResponse> {
    const payload = this.verifyRefreshToken(refreshToken);

    const stored = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });

    const invalid = new UnauthorizedException('Sessão inválida ou expirada.');

    if (!stored || stored.userId !== payload.sub) {
      throw invalid;
    }

    if (stored.revokedAt || stored.expiresAt < new Date()) {
      await this.revokeAllForUser(payload.sub);
      throw invalid;
    }

    const tokenMatches = await argon2.verify(stored.tokenHash, refreshToken);
    if (!tokenMatches) {
      await this.revokeAllForUser(payload.sub);
      throw invalid;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user || !user.isActive) {
      throw invalid;
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.buildAuthResponse(user);
  }

  /**
   * Encerra a sessão revogando todos os refresh tokens ativos do usuário.
   *
   * @param userId - Identificador do usuário autenticado.
   */
  async logout(userId: string): Promise<void> {
    await this.revokeAllForUser(userId);
  }

  /**
   * Emite os tokens, persiste o refresh e monta a resposta de autenticação.
   *
   * @param user - Usuário já autenticado/criado.
   * @returns Resposta com tokens e perfil público.
   */
  private async buildAuthResponse(user: User): Promise<AuthResponse> {
    const tokens = await this.issueTokens(user);
    return { ...tokens, user: this.toUserView(user) };
  }

  /**
   * Gera o access token e o refresh token, persistindo o hash deste último.
   *
   * @param user - Usuário dono da sessão.
   * @returns Par `{ accessToken, refreshToken }`.
   */
  private async issueTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessPayload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwt.signAsync(accessPayload, {
      secret: this.config.jwt.accessSecret,
      expiresIn: this.config.jwt.accessTtl,
    });

    const jti = randomUUID();
    const refreshPayload: RefreshTokenPayload = { sub: user.id, jti };

    const refreshToken = await this.jwt.signAsync(refreshPayload, {
      secret: this.config.jwt.refreshSecret,
      expiresIn: this.config.jwt.refreshTtl,
    });

    const decoded = this.jwt.decode(refreshToken) as { exp: number };
    const expiresAt = new Date(decoded.exp * 1000);
    const tokenHash = await argon2.hash(refreshToken);

    await this.prisma.refreshToken.create({
      data: { id: jti, userId: user.id, tokenHash, expiresAt },
    });

    return { accessToken, refreshToken };
  }

  /**
   * Verifica a assinatura e a validade do refresh token.
   *
   * @param refreshToken - Token a verificar.
   * @returns Claims do refresh token.
   * @throws UnauthorizedException quando a verificação falha.
   */
  private verifyRefreshToken(refreshToken: string): RefreshTokenPayload {
    try {
      return this.jwt.verify<RefreshTokenPayload>(refreshToken, {
        secret: this.config.jwt.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }
  }

  /**
   * Revoga todos os refresh tokens ativos de um usuário.
   *
   * @param userId - Identificador do usuário.
   */
  private async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Projeta a entidade `User` no perfil público seguro.
   *
   * @param user - Entidade persistida.
   * @returns Visão sem dados sensíveis.
   */
  private toUserView(user: User): AuthUserView {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
    };
  }
}
