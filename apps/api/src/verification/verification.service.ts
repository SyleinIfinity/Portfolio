import { Injectable, NotFoundException } from '@nestjs/common';
import { VerificationStatus } from '@prisma/client';
import * as QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';
import { AuthenticatedUser } from '../auth/auth.types';

@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  async getPublicVerification(code: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { verificationCode: code },
      include: {
        verifiedBy: {
          select: { name: true, title: true, organization: true, email: true },
        },
      },
    });
    if (!achievement) {
      throw new NotFoundException(`Verification code "${code}" not found`);
    }

    const profile = await this.prisma.profile.findUnique({
      where: { id: 'main' },
      select: {
        fullName: true,
        domain: true,
        universityVi: true,
        cohort: true,
        studentId: true,
      },
    });

    const signatureValid =
      achievement.verificationStatus === VerificationStatus.VERIFIED &&
      this.crypto.verifyAchievementSignature(
        {
          verificationCode: achievement.verificationCode,
          titleVi: achievement.titleVi,
          issuerVi: achievement.issuerVi,
          issueDate: achievement.issueDate,
          evidenceSha256: achievement.evidenceSha256,
        },
        achievement.signatureEd25519,
      );

    const verifyUrl = `https://${profile?.domain || process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn'}/verify/${achievement.verificationCode}`;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      width: 240,
      color: { dark: '#16181A', light: '#F5F4F6' },
    });

    return {
      achievement,
      owner: profile,
      cryptography: {
        algorithm: 'Ed25519 + SHA-256',
        publicKeyFingerprint: this.crypto.getPublicKeyFingerprint(),
        publicKeyPem: this.crypto.getPublicKeyPem(),
        signatureValid,
        verifyUrl,
        qrDataUrl,
      },
    };
  }

  async checkHash(code: string, providedSha256: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { verificationCode: code },
    });
    if (!achievement) {
      throw new NotFoundException(`Verification code "${code}" not found`);
    }

    const normalizedActual = providedSha256.trim().toLowerCase();
    const normalizedExpected = achievement.evidenceSha256.trim().toLowerCase();
    const matched = normalizedActual === normalizedExpected;

    return {
      verificationCode: code,
      matched,
      verdict: matched ? 'INTACT' : 'TAMPERED',
      expectedHash: normalizedExpected,
      actualHash: normalizedActual,
      checkedAt: new Date().toISOString(),
    };
  }

  async checkFileBuffer(code: string, buffer: Buffer) {
    const actualHash = this.crypto.sha256Buffer(buffer);
    return this.checkHash(code, actualHash);
  }

  async listVerifierQueue() {
    const items = await this.prisma.achievement.findMany({
      orderBy: [{ verificationStatus: 'asc' }, { sortOrder: 'asc' }],
      include: {
        verifiedBy: {
          select: { name: true, title: true, organization: true },
        },
      },
    });
    return items.map((item) => ({
      ...item,
      signatureValid:
        item.verificationStatus === VerificationStatus.VERIFIED &&
        this.crypto.verifyAchievementSignature(
          {
            verificationCode: item.verificationCode,
            titleVi: item.titleVi,
            issuerVi: item.issuerVi,
            issueDate: item.issueDate,
            evidenceSha256: item.evidenceSha256,
          },
          item.signatureEd25519,
        ),
    }));
  }

  async verifyAchievement(
    verifier: AuthenticatedUser,
    id: string,
    note?: string,
  ) {
    const existing = await this.prisma.achievement.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Achievement not found');
    }

    const evidenceSha256 = this.crypto.computeAchievementEvidenceHash({
      verificationCode: existing.verificationCode,
      titleVi: existing.titleVi,
      issuerVi: existing.issuerVi,
      issueDate: existing.issueDate,
      evidenceFilePath: existing.evidenceFilePath,
    });

    const signatureEd25519 = this.crypto.signAchievement({
      verificationCode: existing.verificationCode,
      titleVi: existing.titleVi,
      issuerVi: existing.issuerVi,
      issueDate: existing.issueDate,
      evidenceSha256,
    });

    const updated = await this.prisma.achievement.update({
      where: { id },
      data: {
        evidenceSha256,
        signatureEd25519,
        verificationStatus: VerificationStatus.VERIFIED,
        verifiedById: verifier.id,
        verifiedAt: new Date(),
        verifierNote:
          note?.trim() ||
          `Đã xác thực và ký số Ed25519 bởi ${verifier.name}.`,
      },
      include: {
        verifiedBy: {
          select: { name: true, title: true, organization: true },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: verifier.id,
        actorEmail: verifier.email,
        actorRole: verifier.role,
        action: 'VERIFY',
        entityType: 'Achievement',
        entityId: id,
        summary: `Ký chứng thực Ed25519 cho ${updated.verificationCode} (${updated.titleVi})`,
      },
    });

    return {
      ...updated,
      signatureValid: true,
    };
  }

  async revokeAchievement(
    verifier: AuthenticatedUser,
    id: string,
    note?: string,
  ) {
    const existing = await this.prisma.achievement.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Achievement not found');
    }

    const updated = await this.prisma.achievement.update({
      where: { id },
      data: {
        verificationStatus: VerificationStatus.REVOKED,
        signatureEd25519: null,
        verifiedById: verifier.id,
        verifiedAt: new Date(),
        verifierNote:
          note?.trim() || `Đã thu hồi chứng thực bởi ${verifier.name}.`,
      },
      include: {
        verifiedBy: {
          select: { name: true, title: true, organization: true },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: verifier.id,
        actorEmail: verifier.email,
        actorRole: verifier.role,
        action: 'REVOKE',
        entityType: 'Achievement',
        entityId: id,
        summary: `Thu hồi chứng thực ${updated.verificationCode}`,
      },
    });

    return {
      ...updated,
      signatureValid: false,
    };
  }
}
