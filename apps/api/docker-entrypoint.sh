#!/bin/sh
set -e

echo "[api] Running Prisma migrations..."
npx prisma migrate deploy

echo "[api] Running idempotent seed..."
npx tsx prisma/seed.ts

echo "[api] Starting NestJS API..."
exec node dist/main.js
