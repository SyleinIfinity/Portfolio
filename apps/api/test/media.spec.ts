import { BadRequestException } from '@nestjs/common';
import { MediaCategory, Role } from '@prisma/client';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { CryptoService } from '../src/crypto/crypto.service';
import { MediaService, sanitizeFolderPath } from '../src/media/media.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuthenticatedUser } from '../src/auth/auth.types';

describe('MediaService (structured folders + metadata DB + security)', () => {
  let tmpDir: string;
  let service: MediaService;
  let crypto: CryptoService;

  const actor: AuthenticatedUser = {
    id: 'u-admin',
    email: 'admin@example.com',
    name: 'Admin',
    role: Role.ADMIN,
  };

  const mockDb: Record<string, Record<string, unknown>> = {};
  const prismaMock = {
    mediaAsset: {
      findMany: jest.fn().mockImplementation(() => Promise.resolve(Object.values(mockDb))),
      findUnique: jest.fn().mockImplementation(({ where }) => Promise.resolve(mockDb[where.id] || null)),
      create: jest.fn().mockImplementation(({ data }) => {
        const record = { id: `m-${Date.now()}-${Math.random()}`, ...data };
        mockDb[record.id] = record;
        return Promise.resolve(record);
      }),
      delete: jest.fn().mockImplementation(({ where }) => {
        const removed = mockDb[where.id];
        delete mockDb[where.id];
        return Promise.resolve(removed);
      }),
    },
    auditLog: {
      create: jest.fn().mockResolvedValue({}),
    },
  } as unknown as PrismaService;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-media-test-'));
    process.env.MEDIA_DIR = tmpDir;
    process.env.JWT_SECRET = 'unit-test-secret-key-at-least-32-characters-long';
    crypto = new CryptoService();
    service = new MediaService(prismaMock, crypto);
  });

  afterAll(() => {
    delete process.env.MEDIA_DIR;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('rejects unsupported MIME types and traversal subfolders', async () => {
    const fakeExe = {
      originalname: 'evil.sh',
      mimetype: 'text/x-shellscript',
      size: 12,
      buffer: Buffer.from('#!/bin/sh'),
    } as Express.Multer.File;

    await expect(
      service.uploadFile(actor, fakeExe, { category: MediaCategory.GENERAL }),
    ).rejects.toThrow(BadRequestException);

    expect(() => sanitizeFolderPath('../outside')).toThrow(BadRequestException);
    expect(() => sanitizeFolderPath('a/b/c')).toThrow(BadRequestException);
    expect(sanitizeFolderPath('Recipe-Hub')).toBe('recipe-hub');
  });

  it('stores files in category/subFolder hierarchy, hashes SHA-256, and deletes cleanly', async () => {
    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );
    const file = {
      originalname: 'demo.png',
      mimetype: 'image/png',
      size: pngBytes.length,
      buffer: pngBytes,
    } as Express.Multer.File;

    const created = await service.uploadFile(actor, file, {
      category: MediaCategory.PROJECT,
      subFolder: 'recipe-hub',
      altVi: 'Ảnh demo',
    });

    expect(created.folder).toBe('projects/recipe-hub');
    expect(created.storagePath).toBe(`projects/recipe-hub/${created.filename}`);
    expect(created.url).toBe(`/media/projects/recipe-hub/${created.filename}`);
    expect(created.sha256).toBe(crypto.sha256Buffer(pngBytes));

    const diskPath = path.join(tmpDir, ...created.storagePath.split('/'));
    expect(fs.existsSync(diskPath)).toBe(true);
    expect(crypto.sha256FileIfExists(created.url)).toBe(created.sha256);

    const deleted = await service.deleteAsset(actor, created.id);
    expect(deleted.deleted).toBe(true);
    expect(fs.existsSync(diskPath)).toBe(false);
  });
});
