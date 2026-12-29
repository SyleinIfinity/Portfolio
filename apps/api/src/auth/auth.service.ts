import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';
import { AuthenticatedUser } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; user: AuthenticatedUser }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !this.crypto.verifyPassword(password, user.passwordHash)) {
      await this.prisma.auditLog.create({
        data: {
          actorId: user?.id ?? null,
          actorEmail: normalizedEmail,
          actorRole: user?.role ?? 'UNKNOWN',
          action: 'LOGIN_FAILED',
          entityType: 'Auth',
          entityId: user?.id ?? null,
          summary: `Đăng nhập thất bại cho tài khoản ${normalizedEmail}`,
        },
      });
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, role: user.role },
      {
        secret:
          process.env.JWT_SECRET || 'dev-only-eportfolio-jwt-secret-change-me',
        expiresIn: (process.env.JWT_EXPIRES_IN ||
          '12h') as JwtSignOptions['expiresIn'],
      },
    );

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'LOGIN_SUCCESS',
        entityType: 'Auth',
        entityId: user.id,
        summary: `Đăng nhập thành công (${user.role})`,
      },
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        title: user.title,
        organization: user.organization,
      },
    };
  }
}
