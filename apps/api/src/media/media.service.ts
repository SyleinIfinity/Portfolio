import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { MediaCategory } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';
import { AuthenticatedUser } from '../auth/auth.types';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

const CATEGORY_BASE_FOLDER: Record<MediaCategory, string> = {
  AVATAR: 'avatar',
  EVIDENCE: 'credentials',
  PROJECT: 'projects',
  GENERAL: 'general',
};

const STANDARD_MEDIA_DIRS = [
  'avatar',
  'credentials/vnpt-2026',
  'projects/recipe-hub',
  'projects/doctorfinder',
  'projects/webpc-ecommerce',
  'projects/veloaxis',
  'general',
];

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function resolveMediaDir(): string {
  const configured = process.env.MEDIA_DIR?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  const prodDir = '/root/portfolio/media';
  if (fs.existsSync(prodDir)) {
    return prodDir;
  }
  return path.resolve(process.cwd(), 'storage/media');
}

export function ensureMediaDir(): string {
  const dir = resolveMediaDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function sanitizeFolderPath(raw?: string): string {
  if (!raw) return '';
  if (raw.includes('..') || raw.includes('\\') || raw.includes('\0')) {
    throw new BadRequestException('Invalid folder path');
  }
  const segments = raw
    .split('/')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (segments.length > 2) {
    throw new BadRequestException('Folder nesting exceeds max depth (2)');
  }
  for (const seg of segments) {
    if (!/^[a-z0-9][a-z0-9_-]{0,48}$/.test(seg)) {
      throw new BadRequestException(`Invalid folder segment: ${seg}`);
    }
  }
  return segments.join('/');
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  getMediaDir(): string {
    return ensureMediaDir();
  }

  private resolveSafeStoragePath(storagePath: string): string {
    if (
      !storagePath ||
      storagePath.includes('..') ||
      storagePath.includes('\\') ||
      storagePath.includes('\0')
    ) {
      throw new BadRequestException('Invalid media storage path');
    }
    const segments = storagePath.split('/').filter(Boolean);
    if (segments.length === 0 || segments.length > 4) {
      throw new BadRequestException('Invalid media storage path depth');
    }
    for (const seg of segments) {
      if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(seg)) {
        throw new BadRequestException('Invalid media path segment');
      }
    }
    const dir = this.getMediaDir();
    const candidate = path.resolve(dir, ...segments);
    if (!candidate.startsWith(dir + path.sep)) {
      throw new BadRequestException('Invalid media path');
    }
    return candidate;
  }

  async listAll(filter?: { category?: MediaCategory; folder?: string }) {
    const cleanFolder = filter?.folder ? sanitizeFolderPath(filter.folder) : undefined;
    return this.prisma.mediaAsset.findMany({
      where: {
        ...(filter?.category ? { category: filter.category } : {}),
        ...(cleanFolder ? { folder: { startsWith: cleanFolder } } : {}),
      },
      orderBy: [{ folder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async uploadFile(
    actor: AuthenticatedUser,
    file: Express.Multer.File,
    meta: {
      category?: MediaCategory;
      subFolder?: string;
      altVi?: string;
      altEn?: string;
    },
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Missing file upload');
    }
    const ext = ALLOWED_MIME_TYPES[file.mimetype];
    if (!ext) {
      throw new BadRequestException(
        'Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, PDF.',
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new BadRequestException('File size exceeds 10MB limit.');
    }

    const category = meta.category || MediaCategory.GENERAL;
    const baseFolder = CATEGORY_BASE_FOLDER[category];
    const cleanSub = sanitizeFolderPath(meta.subFolder);
    const folder = cleanSub ? `${baseFolder}/${cleanSub}` : baseFolder;

    const baseName =
      path
        .basename(file.originalname || 'file', path.extname(file.originalname || ''))
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'asset';

    const filename = `${Date.now()}-${baseName}.${ext}`;
    const storagePath = `${folder}/${filename}`;
    const targetPath = this.resolveSafeStoragePath(storagePath);

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, file.buffer);

    const sha256 = this.crypto.sha256Buffer(file.buffer);
    const url = `/media/${storagePath}`;

    const created = await this.prisma.mediaAsset.create({
      data: {
        filename,
        folder,
        storagePath,
        originalName: file.originalname || filename,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        sha256,
        url,
        category,
        altVi: meta.altVi?.trim() || null,
        altEn: meta.altEn?.trim() || null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'UPLOAD_MEDIA',
        entityType: 'MediaAsset',
        entityId: created.id,
        summary: `Tải lên media: ${created.storagePath}`,
      },
    });

    return created;
  }

  async deleteAsset(actor: AuthenticatedUser, id: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    const targetPath = this.resolveSafeStoragePath(asset.storagePath);
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }

    await this.prisma.mediaAsset.delete({ where: { id } });

    await this.prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'DELETE_MEDIA',
        entityType: 'MediaAsset',
        entityId: id,
        summary: `Xóa media: ${asset.storagePath}`,
      },
    });

    return { deleted: true, id, storagePath: asset.storagePath };
  }

  async syncInitialMediaAssets(): Promise<void> {
    const mediaDir = this.getMediaDir();
    for (const relDir of STANDARD_MEDIA_DIRS) {
      const fullDir = path.resolve(mediaDir, ...relDir.split('/'));
      if (!fs.existsSync(fullDir)) {
        fs.mkdirSync(fullDir, { recursive: true });
      }
    }

    const bundledSources: {
      filename: string;
      folder: string;
      mimeType: string;
      category: MediaCategory;
      altVi: string;
      altEn: string;
      candidates: string[];
    }[] = [
      {
        filename: 'avatar.jpg',
        folder: 'avatar',
        mimeType: 'image/jpeg',
        category: MediaCategory.AVATAR,
        altVi: 'Ảnh chân dung',
        altEn: 'Portrait photo',
        candidates: [
          path.resolve(process.cwd(), '../web/public/assets/avatar.jpg'),
          path.resolve(process.cwd(), 'apps/web/public/assets/avatar.jpg'),
        ],
      },
      {
        filename: 'vnpt-eval-p1.jpg',
        folder: 'credentials/vnpt-2026',
        mimeType: 'image/jpeg',
        category: MediaCategory.EVIDENCE,
        altVi: 'Phiếu nhận xét thực tập VNPT Quảng Ngãi — Trang 1',
        altEn: 'VNPT Quang Ngai Internship Evaluation — Page 1',
        candidates: [
          path.resolve(process.cwd(), 'assets/evidence/vnpt-eval-p1.jpg'),
          path.resolve(process.cwd(), 'apps/api/assets/evidence/vnpt-eval-p1.jpg'),
          path.resolve(process.cwd(), '../web/public/evidence/vnpt-eval-p1.jpg'),
        ],
      },
      {
        filename: 'vnpt-eval-p2.jpg',
        folder: 'credentials/vnpt-2026',
        mimeType: 'image/jpeg',
        category: MediaCategory.EVIDENCE,
        altVi: 'Phiếu nhận xét thực tập VNPT Quảng Ngãi — Trang 2',
        altEn: 'VNPT Quang Ngai Internship Evaluation — Page 2',
        candidates: [
          path.resolve(process.cwd(), 'assets/evidence/vnpt-eval-p2.jpg'),
          path.resolve(process.cwd(), 'apps/api/assets/evidence/vnpt-eval-p2.jpg'),
          path.resolve(process.cwd(), '../web/public/evidence/vnpt-eval-p2.jpg'),
        ],
      },
    ];

    const legacyFlatNames = ['avatar.jpg', 'vnpt-eval-p1.jpg', 'vnpt-eval-p2.jpg'];

    for (const item of bundledSources) {
      const storagePath = `${item.folder}/${item.filename}`;
      const destPath = this.resolveSafeStoragePath(storagePath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });

      if (!fs.existsSync(destPath)) {
        const legacyPath = path.resolve(mediaDir, item.filename);
        const src = fs.existsSync(legacyPath)
          ? legacyPath
          : item.candidates.find((c) => fs.existsSync(c));
        if (!src) {
          this.logger.warn(`Initial media source not found for ${storagePath}`);
          continue;
        }
        fs.copyFileSync(src, destPath);
      }

      const buf = fs.readFileSync(destPath);
      const sha256 = this.crypto.sha256Buffer(buf);
      const url = `/media/${storagePath}`;

      await this.prisma.mediaAsset.upsert({
        where: { storagePath },
        update: {
          filename: item.filename,
          folder: item.folder,
          mimeType: item.mimeType,
          sizeBytes: buf.length,
          sha256,
          url,
          category: item.category,
          altVi: item.altVi,
          altEn: item.altEn,
        },
        create: {
          filename: item.filename,
          folder: item.folder,
          storagePath,
          originalName: item.filename,
          mimeType: item.mimeType,
          sizeBytes: buf.length,
          sha256,
          url,
          category: item.category,
          altVi: item.altVi,
          altEn: item.altEn,
        },
      });
    }

    // Clean up legacy flat copies & DB rows after structured files are safely in place
    for (const flat of legacyFlatNames) {
      const legacyPath = path.resolve(mediaDir, flat);
      if (fs.existsSync(legacyPath) && fs.statSync(legacyPath).isFile()) {
        fs.unlinkSync(legacyPath);
      }
    }
    await this.prisma.mediaAsset.deleteMany({
      where: { storagePath: { in: legacyFlatNames } },
    });
  }
}
