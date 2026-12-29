import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { VerificationService } from './verification.service';
import { CheckHashDto, VerifyActionDto } from './verification.dto';

@ApiTags('Cryptographic Verification')
@Controller()
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get('verify/:code')
  getPublicVerification(@Param('code') code: string) {
    return this.verificationService.getPublicVerification(code);
  }

  @Post('verify/:code/check-hash')
  @HttpCode(HttpStatus.OK)
  checkHash(@Param('code') code: string, @Body() dto: CheckHashDto) {
    return this.verificationService.checkHash(code, dto.sha256);
  }

  @Post('verify/:code/check-file')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  checkFile(
    @Param('code') code: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Please upload an evidence file to verify');
    }
    return this.verificationService.checkFileBuffer(code, file.buffer);
  }

  @Get('verifier/queue')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.VERIFIER, Role.ADMIN)
  getQueue() {
    return this.verificationService.listVerifierQueue();
  }

  @Post('verifier/achievements/:id/verify')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.VERIFIER)
  verifyAchievement(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: VerifyActionDto,
  ) {
    return this.verificationService.verifyAchievement(req.user, id, dto.note);
  }

  @Post('verifier/achievements/:id/revoke')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.VERIFIER)
  revokeAchievement(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: VerifyActionDto,
  ) {
    return this.verificationService.revokeAchievement(req.user, id, dto.note);
  }
}
