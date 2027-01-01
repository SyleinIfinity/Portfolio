import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface CanonicalAchievementInput {
  verificationCode: string;
  titleVi: string;
  issuerVi: string;
  issueDate: string;
  evidenceSha256: string;
}

@Injectable()
export class CryptoService {
  private readonly logger = new Logger(CryptoService.name);
  private readonly privateKey: crypto.KeyObject;
  private readonly publicKey: crypto.KeyObject;
  private readonly publicKeyFingerprint: string;

  constructor() {
    const { privateKey, publicKey } = this.loadOrDeriveEd25519Keypair();
    this.privateKey = privateKey;
    this.publicKey = publicKey;
    const spkiDer = this.publicKey.export({ type: 'spki', format: 'der' });
    this.publicKeyFingerprint = crypto
      .createHash('sha256')
      .update(spkiDer)
      .digest('hex')
      .slice(0, 16)
      .toUpperCase();
  }

  private loadOrDeriveEd25519Keypair(): {
    privateKey: crypto.KeyObject;
    publicKey: crypto.KeyObject;
  } {
    const configured = process.env.SIGNING_PRIVATE_KEY?.trim();

    if (configured && configured.includes('BEGIN PRIVATE KEY')) {
      const privateKey = crypto.createPrivateKey(configured);
      const publicKey = crypto.createPublicKey(privateKey);
      return { privateKey, publicKey };
    }

    let seed32: Buffer;
    if (configured && configured.length >= 32) {
      const decoded = Buffer.from(configured, 'base64');
      seed32 =
        decoded.length === 32
          ? decoded
          : crypto.createHash('sha256').update(configured).digest();
    } else {
      const fallbackMaterial =
        process.env.JWT_SECRET || 'dev-only-eportfolio-ed25519-fallback';
      this.logger.warn(
        'SIGNING_PRIVATE_KEY not set; deriving deterministic Ed25519 keypair from JWT_SECRET (suitable for demo/local).',
      );
      seed32 = crypto
        .createHash('sha256')
        .update(`ed25519-seed:${fallbackMaterial}`)
        .digest();
    }

    // PKCS8 DER wrapper for an Ed25519 32-byte private key seed (RFC 8410)
    const pkcs8Prefix = Buffer.from('302e020100300506032b657004220420', 'hex');
    const pkcs8Der = Buffer.concat([pkcs8Prefix, seed32]);
    const privateKey = crypto.createPrivateKey({
      key: pkcs8Der,
      format: 'der',
      type: 'pkcs8',
    });
    const publicKey = crypto.createPublicKey(privateKey);
    return { privateKey, publicKey };
  }

  hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt:${salt}:${derived}`;
  }

  verifyPassword(password: string, stored: string): boolean {
    const parts = stored.split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') {
      return false;
    }
    const [, salt, hashHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  }

  sha256Buffer(buffer: Buffer | string): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  sha256FileIfExists(relativeOrAbsPath?: string | null): string | null {
    if (
      !relativeOrAbsPath ||
      relativeOrAbsPath.includes('..') ||
      relativeOrAbsPath.includes('\\') ||
      relativeOrAbsPath.includes('\0')
    ) {
      return null;
    }

    const mediaDirs = [
      process.env.MEDIA_DIR?.trim()
        ? path.resolve(process.env.MEDIA_DIR.trim())
        : null,
      '/root/portfolio/media',
      path.resolve(process.cwd(), 'storage/media'),
    ].filter((dir): dir is string => Boolean(dir));

    // 1. Check structured /media/<folder>/<file> relative path inside MEDIA_DIR
    const normalized = relativeOrAbsPath.replace(/^\/+/, '');
    const relMedia = normalized.startsWith('media/')
      ? normalized.slice('media/'.length)
      : normalized;
    const segments = relMedia.split('/').filter(Boolean);
    if (
      segments.length > 0 &&
      segments.length <= 4 &&
      segments.every((s) => /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(s))
    ) {
      for (const dir of mediaDirs) {
        const candidate = path.resolve(dir, ...segments);
        if (!candidate.startsWith(dir + path.sep)) {
          continue;
        }
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return this.sha256Buffer(fs.readFileSync(candidate));
        }
      }
    }

    // 2. Fallback to bundled evidence directories by basename
    const fileName = path.basename(relativeOrAbsPath);
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(fileName)) {
      return null;
    }
    const bundledDirs = [
      path.resolve(process.cwd(), 'assets/evidence'),
      path.resolve(process.cwd(), 'apps/api/assets/evidence'),
      path.resolve(process.cwd(), '../web/public/evidence'),
      path.resolve(process.cwd(), 'apps/web/public/evidence'),
    ];
    for (const dir of bundledDirs) {
      const candidate = path.resolve(dir, fileName);
      if (!candidate.startsWith(dir + path.sep)) {
        continue;
      }
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return this.sha256Buffer(fs.readFileSync(candidate));
      }
    }
    return null;
  }

  computeAchievementEvidenceHash(input: {
    verificationCode: string;
    titleVi: string;
    issuerVi: string;
    issueDate: string;
    evidenceFilePath?: string | null;
  }): string {
    const fileHash = this.sha256FileIfExists(input.evidenceFilePath);
    if (fileHash) {
      return fileHash;
    }
    const canonicalText = JSON.stringify({
      verificationCode: input.verificationCode,
      titleVi: input.titleVi,
      issuerVi: input.issuerVi,
      issueDate: input.issueDate,
    });
    return this.sha256Buffer(canonicalText);
  }

  buildCanonicalSigningPayload(input: CanonicalAchievementInput): string {
    return JSON.stringify({
      v: 1,
      code: input.verificationCode,
      title: input.titleVi,
      issuer: input.issuerVi,
      issueDate: input.issueDate,
      sha256: input.evidenceSha256,
    });
  }

  signAchievement(input: CanonicalAchievementInput): string {
    const payload = Buffer.from(this.buildCanonicalSigningPayload(input), 'utf8');
    const signature = crypto.sign(null, payload, this.privateKey);
    return signature.toString('base64');
  }

  verifyAchievementSignature(
    input: CanonicalAchievementInput,
    signatureBase64?: string | null,
  ): boolean {
    if (!signatureBase64) {
      return false;
    }
    try {
      const payload = Buffer.from(
        this.buildCanonicalSigningPayload(input),
        'utf8',
      );
      const signature = Buffer.from(signatureBase64, 'base64');
      return crypto.verify(null, payload, this.publicKey, signature);
    } catch {
      return false;
    }
  }

  getPublicKeyFingerprint(): string {
    return this.publicKeyFingerprint;
  }

  getPublicKeyPem(): string {
    return this.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  }
}
