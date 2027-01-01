import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as path from 'path';
import * as fs from 'fs';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/prisma-exception.filter';
import { ensureMediaDir } from './media/media.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const portfolioDomain = (
    process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn'
  ).trim();
  const allowedOrigins = new Set(
    (
      process.env.CORS_ORIGINS ||
      'http://localhost:8080,http://localhost:5173,http://127.0.0.1:5173'
    )
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  );
  if (portfolioDomain) {
    allowedOrigins.add(`https://${portfolioDomain}`);
    allowedOrigins.add(`https://www.${portfolioDomain}`);
  }
  const isDev = process.env.NODE_ENV !== 'production';

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (
        !origin ||
        allowedOrigins.has('*') ||
        allowedOrigins.has(origin) ||
        (isDev && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
      ) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  });

  app.enableShutdownHooks();

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Serve runtime uploaded media from dedicated MEDIA_DIR (/root/portfolio/media)
  const mediaDir = ensureMediaDir();
  app.use('/media', express.static(mediaDir, { maxAge: '7d' }));

  // Serve bundled evidence assets directly when API runs standalone (e.g. Render)
  const evidenceDir = [
    path.resolve(process.cwd(), 'assets/evidence'),
    path.resolve(process.cwd(), 'apps/api/assets/evidence'),
  ].find((dir) => fs.existsSync(dir));
  if (evidenceDir) {
    app.use('/evidence', express.static(evidenceDir));
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Phan Văn Khánh — Verified e-Portfolio API')
    .setDescription(
      'NestJS + Prisma + PostgreSQL REST API with RBAC (ADMIN / VERIFIER / GUEST), Ed25519 + SHA-256 credential verification, and dynamic PII-safe PDF CV generation.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || process.env.API_PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`e-Portfolio API listening on http://0.0.0.0:${port}/api`);
}

bootstrap();
