import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as path from 'path';
import * as fs from 'fs';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const corsOrigins = (
    process.env.CORS_ORIGINS ||
    'http://localhost:8080,http://localhost:5173,http://127.0.0.1:5173'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin || corsOrigins.includes('*') || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, origin.endsWith('.vercel.app') || origin.endsWith('.id.vn'));
    },
    credentials: true,
  });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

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

  const port = Number(process.env.API_PORT || process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`e-Portfolio API listening on http://0.0.0.0:${port}/api`);
}

bootstrap();
