import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { MediaCategory, Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { MediaService } from './media.service';

@ApiTags('Media Library')
@Controller()
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get('media')
  listPublic(
    @Query('category') category?: MediaCategory,
    @Query('folder') folder?: string,
  ) {
    const valid =
      category && Object.values(MediaCategory).includes(category)
        ? category
        : undefined;
    return this.mediaService.listAll({ category: valid, folder });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/media')
  listAdmin(
    @Query('category') category?: MediaCategory,
    @Query('folder') folder?: string,
  ) {
    const valid =
      category && Object.values(MediaCategory).includes(category)
        ? category
        : undefined;
    return this.mediaService.listAll({ category: valid, folder });
  }

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post('admin/media/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  upload(
    @Req() req: { user: AuthenticatedUser },
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      category?: MediaCategory;
      subFolder?: string;
      altVi?: string;
      altEn?: string;
    },
  ) {
    const category =
      body?.category && Object.values(MediaCategory).includes(body.category)
        ? body.category
        : MediaCategory.GENERAL;
    return this.mediaService.uploadFile(req.user, file, {
      category,
      subFolder: body?.subFolder,
      altVi: body?.altVi,
      altEn: body?.altEn,
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('admin/media/:id')
  remove(@Req() req: { user: AuthenticatedUser }, @Param('id') id: string) {
    return this.mediaService.deleteAsset(req.user, id);
  }
}
