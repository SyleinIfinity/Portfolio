import { Global, Module } from '@nestjs/common';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginRateLimitGuard } from './login-rate-limit.guard';
import { RolesGuard } from './roles.guard';

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret:
        process.env.JWT_SECRET || 'dev-only-eportfolio-jwt-secret-change-me',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN ||
          '12h') as JwtSignOptions['expiresIn'],
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, LoginRateLimitGuard, RolesGuard],
  exports: [
    AuthService,
    JwtAuthGuard,
    LoginRateLimitGuard,
    RolesGuard,
    JwtModule,
  ],
})
export class AuthModule {}
