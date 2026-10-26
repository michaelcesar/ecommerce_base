import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';

import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Repositório de usuários — único ponto de acesso ao Prisma para `User`.
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Cria um usuário.
   *
   * @param data - Dados já com a senha em hash.
   */
  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  /**
   * Lista usuários paginados com filtro opcional.
   *
   * @param params - Filtro e janela de paginação.
   */
  findMany(params: {
    where?: Prisma.UserWhereInput;
    skip?: number;
    take?: number;
  }): Promise<User[]> {
    return this.prisma.user.findMany({
      where: params.where,
      skip: params.skip,
      take: params.take,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Conta usuários que satisfazem o filtro.
   *
   * @param where - Filtro aplicado.
   */
  count(where?: Prisma.UserWhereInput): Promise<number> {
    return this.prisma.user.count({ where });
  }

  /**
   * Busca um usuário pelo identificador.
   *
   * @param id - Identificador do usuário.
   */
  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  /**
   * Busca um usuário pelo e-mail.
   *
   * @param email - E-mail único do usuário.
   */
  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /**
   * Atualiza um usuário.
   *
   * @param id - Identificador do usuário.
   * @param data - Campos a atualizar.
   */
  update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({ where: { id }, data });
  }

  /**
   * Remove um usuário.
   *
   * @param id - Identificador do usuário.
   */
  delete(id: string): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }
}
