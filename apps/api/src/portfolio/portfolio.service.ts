import { Injectable, NotFoundException } from '@nestjs/common';
import { DigitalDomain, VerificationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';

export const DIGITAL_DOMAIN_META: Record<
  DigitalDomain,
  {
    code: string;
    labelVi: string;
    labelEn: string;
    shortVi: string;
    shortEn: string;
    circularRef: string;
  }
> = {
  DATA_INFO: {
    code: 'D1',
    labelVi: 'Khai thác dữ liệu và thông tin',
    labelEn: 'Information & Data Literacy',
    shortVi: 'Dữ liệu & Thông tin',
    shortEn: 'Data & Info',
    circularRef: 'TT 02/2025 – Miền 1',
  },
  COMM_COLLAB: {
    code: 'D2',
    labelVi: 'Giao tiếp và hợp tác trong môi trường số',
    labelEn: 'Communication & Collaboration',
    shortVi: 'Giao tiếp & Hợp tác',
    shortEn: 'Comm & Collab',
    circularRef: 'TT 02/2025 – Miền 2',
  },
  DIGITAL_CONTENT: {
    code: 'D3',
    labelVi: 'Sáng tạo nội dung số',
    labelEn: 'Digital Content Creation',
    shortVi: 'Sáng tạo nội dung số',
    shortEn: 'Digital Content',
    circularRef: 'TT 02/2025 – Miền 3',
  },
  SAFETY: {
    code: 'D4',
    labelVi: 'An toàn trong môi trường số',
    labelEn: 'Safety & Security',
    shortVi: 'An toàn số',
    shortEn: 'Safety',
    circularRef: 'TT 02/2025 – Miền 4',
  },
  PROBLEM_SOLVING: {
    code: 'D5',
    labelVi: 'Giải quyết vấn đề',
    labelEn: 'Problem Solving',
    shortVi: 'Giải quyết vấn đề',
    shortEn: 'Problem Solving',
    circularRef: 'TT 02/2025 – Miền 5',
  },
  AI_APPLICATION: {
    code: 'D6',
    labelVi: 'Ứng dụng Trí tuệ nhân tạo',
    labelEn: 'AI Application',
    shortVi: 'Ứng dụng AI',
    shortEn: 'AI Application',
    circularRef: 'TT 02/2025 – Miền 6',
  },
};

@Injectable()
export class PortfolioService {
  private readonly startedAt = Date.now();

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  async getPublicPortfolio() {
    const [
      profile,
      education,
      skills,
      projects,
      achievementsRaw,
      experiences,
      blogPosts,
    ] = await Promise.all([
      this.prisma.profile.findUnique({ where: { id: 'main' } }),
      this.prisma.education.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.skill.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.project.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.achievement.findMany({
        orderBy: { sortOrder: 'asc' },
        include: {
          verifiedBy: {
            select: { name: true, title: true, organization: true },
          },
        },
      }),
      this.prisma.experience.findMany({
        orderBy: [{ year: 'desc' }, { sortOrder: 'asc' }],
      }),
      this.prisma.blogPost.findMany({
        where: { published: true },
        orderBy: { publishedAt: 'desc' },
      }),
    ]);

    const achievements = achievementsRaw.map((item) => {
      const signatureValid =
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
        );
      return {
        ...item,
        signatureValid,
      };
    });

    const domains = Object.keys(DIGITAL_DOMAIN_META) as DigitalDomain[];
    const digitalCompetenceRadar = domains.map((domain) => {
      const domainSkills = skills.filter((s) => s.digitalDomain === domain);
      const domainProjects = projects.filter((p) =>
        p.digitalDomains.includes(domain),
      );
      const domainAchievements = achievements.filter(
        (a) => a.digitalDomain === domain,
      );
      const avgSkill =
        domainSkills.length > 0
          ? Math.round(
              domainSkills.reduce((acc, s) => acc + s.proficiency, 0) /
                domainSkills.length,
            )
          : 60;
      const verifiedBonus = domainAchievements.some(
        (a) => a.verificationStatus === VerificationStatus.VERIFIED,
      )
        ? 4
        : 0;
      const score = Math.min(100, avgSkill + verifiedBonus);

      return {
        domain,
        ...DIGITAL_DOMAIN_META[domain],
        score,
        skillCount: domainSkills.length,
        projectCount: domainProjects.length,
        achievementCount: domainAchievements.length,
        skillIds: domainSkills.map((s) => s.id),
        projectIds: domainProjects.map((p) => p.id),
        achievementIds: domainAchievements.map((a) => a.id),
      };
    });

    const verifiedCount = achievements.filter(
      (a) => a.verificationStatus === VerificationStatus.VERIFIED && a.signatureValid,
    ).length;

    return {
      profile,
      education,
      skills,
      projects,
      achievements,
      experiences,
      blogPosts,
      digitalCompetenceRadar,
      meta: {
        publicKeyFingerprint: this.crypto.getPublicKeyFingerprint(),
        signingAlgorithm: 'Ed25519 + SHA-256',
        totalProjects: projects.length,
        totalSkills: skills.length,
        totalAchievements: achievements.length,
        verifiedAchievements: verifiedCount,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  async getProjectBySlug(slug: string) {
    const project = await this.prisma.project.findUnique({ where: { slug } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async getHealth() {
    const start = performance.now();
    let dbStatus: 'connected' | 'error' = 'connected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'error';
    }
    const dbLatencyMs = Math.max(1, Math.round(performance.now() - start));

    return {
      status: dbStatus === 'connected' ? 'ok' : 'degraded',
      db: dbStatus,
      dbLatencyMs,
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
      nodeVersion: process.version,
      appVersion: process.env.APP_VERSION || 'v1.0-submit',
      commitSha: (process.env.APP_COMMIT_SHA || 'local').slice(0, 7),
      domain: process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn',
      signingKeyFingerprint: this.crypto.getPublicKeyFingerprint(),
      timestamp: new Date().toISOString(),
    };
  }
}
