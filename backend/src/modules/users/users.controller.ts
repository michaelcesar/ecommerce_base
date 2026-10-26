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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

/**
 * Endpoints de usuários.
 *
 * O perfil próprio (`/me`) está disponível a qualquer usuário autenticado; a
 * gestão de contas é restrita ao papel ADMIN.
 */
@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Retorna o perfil do usuário autenticado.
   *
   * @param userId - Identificador extraído do token.
   */
  @Get('me')
  @ApiOperation({ summary: 'Perfil do usuário autenticado.' })
  me(@CurrentUser('id') userId: string) {
    return this.usersService.findOne(userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Atualiza o próprio perfil (nome/e-mail/foto).' })
  updateMe(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Post('me/avatar')
  @ApiOperation({ summary: 'Envia e define a própria foto de perfil.' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadMyAvatar(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.updateAvatar(userId, file);
  }

  @Patch('me/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Troca a própria senha.' })
  changePassword(
    @CurrentUser('id') userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changeMyPassword(
      userId,
      dto.current,
      dto.password,
    );
  }

  /**
   * Lista usuários (ADMIN).
   *
   * @param query - Paginação e busca.
   */
  @Roles(UserRole.ADMIN)
  @Get()
  @ApiOperation({ summary: 'Lista usuários.' })
  findAll(@Query() query: PaginationQueryDto) {
    return this.usersService.findAll(query);
  }

  /**
   * Cria um usuário operacional (ADMIN).
   *
   * @param dto - Dados de criação.
   */
  @Roles(UserRole.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Cria um usuário.' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  /**
   * Atualiza um usuário (ADMIN).
   *
   * @param id  - Identificador do usuário.
   * @param dto - Campos a atualizar.
   */
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um usuário.' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  /**
   * Remove um usuário (ADMIN).
   *
   * @param id - Identificador do usuário.
   */
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um usuário.' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
