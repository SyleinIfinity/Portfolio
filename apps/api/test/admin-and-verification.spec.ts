import { DigitalDomain, Role, VerificationStatus } from '@prisma/client';
import { AdminService } from '../src/admin/admin.service';
import { AuthenticatedUser } from '../src/auth/auth.types';
import { CryptoService } from '../src/crypto/crypto.service';
import { PortfolioService } from '../src/portfolio/portfolio.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { SeedService } from '../src/seed/seed.service';
import { VerificationService } from '../src/verification/verification.service';

describe('Admin anti-tamper, Verification flow & 6-domain Radar', () => {
  let crypto: CryptoService;

  const adminActor: AuthenticatedUser = {
    id: 'admin-1',
    email: 'admin@phanvankhanh.id.vn',
    name: 'Phan Văn Khánh',
    role: Role.ADMIN,
  };

  const verifierActor: AuthenticatedUser = {
    id: 'verifier-1',
    email: 'verifier@ute.udn.vn',
    name: 'Hội đồng Xác thực',
    role: Role.VERIFIER,
  };

  beforeAll(() => {
    process.env.JWT_SECRET = 'unit-test-secret-key-at-least-32-characters-long';
    delete process.env.SIGNING_PRIVATE_KEY;
    crypto = new CryptoService();
  });

  it('resets VERIFIED achievement to PENDING when core fields (titleVi or verificationCode) are edited', async () => {
    const existing = {
      id: 'ach-1',
      verificationCode: 'UTE-VNPT-2026-01',
      titleVi: 'Thực tập VNPT 9.5/10',
      issuerVi: 'VNPT Quảng Ngãi',
      issueDate: '26/11/2026',
      evidenceFilePath: '/evidence/vnpt-eval-p1.jpg',
      evidenceSha256: crypto.computeAchievementEvidenceHash({
        verificationCode: 'UTE-VNPT-2026-01',
        titleVi: 'Thực tập VNPT 9.5/10',
        issuerVi: 'VNPT Quảng Ngãi',
        issueDate: '26/11/2026',
        evidenceFilePath: '/evidence/vnpt-eval-p1.jpg',
      }),
      verificationStatus: VerificationStatus.VERIFIED,
      signatureEd25519: 'existing-sig',
    };

    const prismaMock = {
      achievement: {
        findUnique: jest.fn().mockResolvedValue(existing),
        update: jest.fn().mockImplementation(({ data }) =>
          Promise.resolve({ ...existing, ...data }),
        ),
      },
      auditLog: {
        create: jest.fn().mockResolvedValue({}),
      },
    } as unknown as PrismaService;

    const adminService = new AdminService(
      prismaMock,
      crypto,
      {} as SeedService,
    );

    // Non-core edit preserves VERIFIED status
    const nonCoreRes = await adminService.updateAchievement(
      adminActor,
      'ach-1',
      { descriptionEn: 'Updated English copy only' },
    );
    expect(nonCoreRes.verificationStatus).toBe(VerificationStatus.VERIFIED);
    expect(nonCoreRes.signatureEd25519).toBe('existing-sig');

    // Editing verificationCode triggers anti-tamper reset to PENDING
    const codeChangedRes = await adminService.updateAchievement(
      adminActor,
      'ach-1',
      { verificationCode: 'UTE-VNPT-2026-99' },
    );
    expect(codeChangedRes.verificationStatus).toBe(VerificationStatus.PENDING);
    expect(codeChangedRes.signatureEd25519).toBeNull();
    expect(prismaMock.auditLog.create).toHaveBeenCalledTimes(2);
  });

  it('signs, verifies, revokes credentials, checks SHA-256 tamper verdicts, and omits verifier email publicly', async () => {
    const baseRecord = {
      id: 'ach-2',
      verificationCode: 'UTE-COMM-2025-01',
      titleVi: 'Hoạt động cộng đồng 100/100',
      issuerVi: 'UTE – ĐH Đà Nẵng',
      issueDate: '2025',
      evidenceFilePath: null,
      evidenceSha256: crypto.computeAchievementEvidenceHash({
        verificationCode: 'UTE-COMM-2025-01',
        titleVi: 'Hoạt động cộng đồng 100/100',
        issuerVi: 'UTE – ĐH Đà Nẵng',
        issueDate: '2025',
      }),
      verificationStatus: VerificationStatus.PENDING,
      signatureEd25519: null as string | null,
      verifiedBy: { name: verifierActor.name, title: 'Verifier', organization: 'UTE' },
    };

    const prismaMock = {
      achievement: {
        findUnique: jest.fn().mockImplementation(() => Promise.resolve(baseRecord)),
        update: jest.fn().mockImplementation(({ data }) => {
          Object.assign(baseRecord, data);
          return Promise.resolve({ ...baseRecord });
        }),
      },
      profile: {
        findUnique: jest.fn().mockResolvedValue({
          fullName: 'Phan Văn Khánh',
          domain: 'phanvankhanh.id.vn',
          universityVi: 'UTE',
          cohort: 'K23',
          studentId: '23115053122114',
        }),
      },
      auditLog: {
        create: jest.fn().mockResolvedValue({}),
      },
    } as unknown as PrismaService;

    const service = new VerificationService(prismaMock, crypto);

    // Approve & sign
    const verified = await service.verifyAchievement(
      verifierActor,
      'ach-2',
      'Checked',
    );
    expect(verified.verificationStatus).toBe(VerificationStatus.VERIFIED);
    expect(verified.signatureValid).toBe(true);
    expect(verified.signatureEd25519).toBeTruthy();

    // Public verification omits verifiedBy.email in Prisma select and verifies Ed25519 live
    const publicRes = await service.getPublicVerification('UTE-COMM-2025-01');
    expect(publicRes.cryptography.signatureValid).toBe(true);
    const findUniqueCall = (prismaMock.achievement.findUnique as jest.Mock).mock
      .calls[1]?.[0];
    expect(findUniqueCall.include.verifiedBy.select.email).toBeUndefined();

    // Tamper Check INTACT vs TAMPERED
    const intact = await service.checkHash(
      'UTE-COMM-2025-01',
      baseRecord.evidenceSha256.toUpperCase(),
    );
    expect(intact.verdict).toBe('INTACT');
    expect(intact.matched).toBe(true);

    const tampered = await service.checkHash(
      'UTE-COMM-2025-01',
      '0'.repeat(64),
    );
    expect(tampered.verdict).toBe('TAMPERED');
    expect(tampered.matched).toBe(false);

    // Revoke
    const revoked = await service.revokeAchievement(
      verifierActor,
      'ach-2',
      'Revoked for audit',
    );
    expect(revoked.verificationStatus).toBe(VerificationStatus.REVOKED);
    expect(revoked.signatureValid).toBe(false);
    expect(revoked.signatureEd25519).toBeNull();
  });

  it('computes 6 Circular 02/2025 radar domains dynamically and caps scores at 100', async () => {
    const prismaMock = {
      profile: { findUnique: jest.fn().mockResolvedValue({ id: 'main' }) },
      education: { findMany: jest.fn().mockResolvedValue([]) },
      skill: {
        findMany: jest.fn().mockResolvedValue([
          { id: 's1', digitalDomain: DigitalDomain.SAFETY, proficiency: 98 },
          { id: 's2', digitalDomain: DigitalDomain.DATA_INFO, proficiency: 80 },
        ]),
      },
      project: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'p1', digitalDomains: [DigitalDomain.SAFETY] },
        ]),
      },
      achievement: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'a1',
            verificationCode: 'UTE-SAFE-1',
            titleVi: 'Safe',
            issuerVi: 'UTE',
            issueDate: '2026',
            digitalDomain: DigitalDomain.SAFETY,
            evidenceSha256: 'a'.repeat(64),
            verificationStatus: VerificationStatus.VERIFIED,
            signatureEd25519: null,
          },
        ]),
      },
      experience: { findMany: jest.fn().mockResolvedValue([]) },
      blogPost: { findMany: jest.fn().mockResolvedValue([]) },
    } as unknown as PrismaService;

    const portfolioService = new PortfolioService(prismaMock, crypto);
    const res = await portfolioService.getPublicPortfolio();

    expect(res.digitalCompetenceRadar).toHaveLength(6);
    const safety = res.digitalCompetenceRadar.find(
      (d) => d.domain === DigitalDomain.SAFETY,
    );
    const dataInfo = res.digitalCompetenceRadar.find(
      (d) => d.domain === DigitalDomain.DATA_INFO,
    );
    const ai = res.digitalCompetenceRadar.find(
      (d) => d.domain === DigitalDomain.AI_APPLICATION,
    );

    // 98 + 4 verified bonus capped at 100
    expect(safety?.score).toBe(100);
    expect(safety?.projectCount).toBe(1);
    expect(dataInfo?.score).toBe(80);
    // Default baseline when domain has no skills yet
    expect(ai?.score).toBe(60);
  });
});
