import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import * as argon2 from 'argon2';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Serviço de bootstrap da aplicação.
 *
 * Executado uma única vez logo após o módulo inicializar. Se não houver
 * nenhum usuário ADMIN no banco, cria automaticamente um a partir das
 * variáveis de ambiente `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `ADMIN_NAME`.
 *
 * Isso elimina a obrigatoriedade de rodar o script de seed para subir o
 * painel administrativo — o banco pode começar completamente vazio.
 */
@Injectable()
export class BootstrapService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BootstrapService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    const adminCount = await this.prisma.user.count({
      where: { role: UserRole.ADMIN },
    });

    if (adminCount > 0) return;

    const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123456';
    const name = process.env.ADMIN_NAME ?? 'Administrador';

    const passwordHash = await argon2.hash(password);

    await this.prisma.user.create({
      data: { name, email, passwordHash, role: UserRole.ADMIN },
    });

    this.logger.log(`Admin criado automaticamente: ${email}`);
  }
}
