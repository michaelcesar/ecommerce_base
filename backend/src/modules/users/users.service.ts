import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, User, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import {
  buildPaginatedResult,
  PaginatedResult,
} from '../../common/dto/paginated-result';
import { StorageService } from '../storage/storage.service';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './users.repository';

/**
 * Perfil público de usuário (sem dados sensíveis como o hash da senha).
 */
export interface UserView {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl: string | null;
  createdAt: Date;
}

/**
 * Regras de negócio de usuários operacionais.
 *
 * Garante e-mail único, protege a senha com Argon2id e nunca expõe o hash,
 * projetando sempre a entidade no {@link UserView}.
 */
@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly storage: StorageService,
  ) {}

  /**
   * Cria um usuário operacional com papel definido.
   *
   * @param dto - Dados de criação.
   * @returns Perfil público do usuário criado.
   * @throws ConflictException quando o e-mail já está em uso.
   */
  async create(dto: CreateUserDto): Promise<UserView> {
    const existing = await this.repository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Já existe um usuário com este e-mail.');
    }

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.repository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: dto.role ?? UserRole.EDITOR,
    });

    return this.toView(user);
  }

  /**
   * Lista usuários paginados, com busca por nome ou e-mail.
   *
   * @param query - Paginação e busca.
   * @returns Resultado paginado de perfis públicos.
   */
  async findAll(query: PaginationQueryDto): Promise<PaginatedResult<UserView>> {
    const where: Prisma.UserWhereInput = {
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { email: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.repository.findMany({ where, skip: query.skip, take: query.limit }),
      this.repository.count(where),
    ]);

    return buildPaginatedResult(
      items.map((user) => this.toView(user)),
      total,
      query.page,
      query.limit,
    );
  }

  /**
   * Recupera o perfil público de um usuário.
   *
   * @param id - Identificador do usuário.
   * @returns Perfil público.
   * @throws NotFoundException quando inexistente.
   */
  async findOne(id: string): Promise<UserView> {
    const user = await this.getOrThrow(id);
    return this.toView(user);
  }

  /**
   * Atualiza um usuário, reaplicando hash quando a senha muda.
   *
   * @param id  - Identificador do usuário.
   * @param dto - Campos a atualizar.
   * @returns Perfil público atualizado.
   */
  async update(id: string, dto: UpdateUserDto): Promise<UserView> {
    await this.getOrThrow(id);

    const passwordHash = dto.password
      ? await argon2.hash(dto.password)
      : undefined;

    const user = await this.repository.update(id, {
      name: dto.name,
      email: dto.email,
      role: dto.role,
      isActive: dto.isActive,
      passwordHash,
    });

    return this.toView(user);
  }

  /**
   * Atualiza o próprio perfil (nome/e-mail) — usado pela vitrine/cliente.
   *
   * @param id   - Usuário autenticado.
   * @param data - Campos editáveis pelo próprio usuário.
   * @throws ConflictException Quando o e-mail já está em uso.
   */
  async updateProfile(
    id: string,
    data: { name?: string; email?: string; avatarUrl?: string },
  ): Promise<UserView> {
    if (data.email) {
      const existing = await this.repository.findByEmail(data.email);
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um usuário com este e-mail.');
      }
    }
    const user = await this.repository.update(id, {
      name: data.name,
      email: data.email,
      avatarUrl: data.avatarUrl,
    });
    return this.toView(user);
  }

  /**
   * Define a foto de perfil do próprio usuário a partir de um arquivo enviado.
   *
   * Sobe o arquivo para o storage (pasta `avatars`) e persiste a URL pública
   * resultante. Disponível a qualquer usuário autenticado (admin ou cliente).
   *
   * @param id   - Usuário autenticado.
   * @param file - Arquivo de imagem enviado (multipart).
   * @returns Perfil público atualizado.
   * @throws BadRequestException quando nenhum arquivo é enviado.
   */
  async updateAvatar(
    id: string,
    file?: Express.Multer.File,
  ): Promise<UserView> {
    if (!file) {
      throw new BadRequestException('Nenhuma imagem foi enviada.');
    }
    await this.getOrThrow(id);
    const { url } = await this.storage.upload(file, 'avatars');
    const user = await this.repository.update(id, { avatarUrl: url });
    return this.toView(user);
  }

  /**
   * Troca a senha do próprio usuário, exigindo a senha atual como prova.
   *
   * @param id      - Usuário autenticado.
   * @param current - Senha atual (verificação Argon2).
   * @param next    - Nova senha (mínimo 8).
   */
  async changeMyPassword(
    id: string,
    current: string,
    next: string,
  ): Promise<void> {
    if (next.length < 8) {
      throw new BadRequestException('A nova senha precisa ter 8+ caracteres.');
    }
    const user = await this.getOrThrow(id);
    const matches = await argon2.verify(user.passwordHash, current);
    if (!matches) throw new BadRequestException('Senha atual incorreta.');
    const passwordHash = await argon2.hash(next);
    await this.repository.update(id, { passwordHash });
  }

  /**
   * Remove um usuário.
   *
   * @param id - Identificador do usuário.
   */
  async remove(id: string): Promise<void> {
    await this.getOrThrow(id);
    await this.repository.delete(id);
  }

  /**
   * Recupera a entidade ou lança quando inexistente.
   *
   * @param id - Identificador do usuário.
   * @returns Entidade `User`.
   * @throws NotFoundException quando inexistente.
   */
  private async getOrThrow(id: string): Promise<User> {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    return user;
  }

  /**
   * Projeta a entidade no perfil público, descartando dados sensíveis.
   *
   * @param user - Entidade persistida.
   * @returns Perfil público seguro.
   */
  private toView(user: User): UserView {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };
  }
}
