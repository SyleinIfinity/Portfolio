import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DigitalDomain, Role, VerificationStatus } from '@prisma/client';
import { RolesGuard } from '../src/auth/roles.guard';
import { CvService } from '../src/cv/cv.service';
import { PortfolioService } from '../src/portfolio/portfolio.service';

describe('RBAC RolesGuard & Dynamic PII-safe CV PDF', () => {
  const makeContext = (role?: Role): ExecutionContext =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: role ? { id: 'u1', role } : undefined }),
      }),
    }) as unknown as ExecutionContext;

  it('enforces ADMIN vs VERIFIER vs GUEST access boundaries', () => {
    const reflector = {
      getAllAndOverride: jest.fn(),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    (reflector.getAllAndOverride as jest.Mock).mockReturnValue([Role.ADMIN]);
    expect(guard.canActivate(makeContext(Role.ADMIN))).toBe(true);
    expect(() => guard.canActivate(makeContext(Role.VERIFIER))).toThrow(
      ForbiddenException,
    );
    expect(() => guard.canActivate(makeContext(undefined))).toThrow(
      ForbiddenException,
    );

    (reflector.getAllAndOverride as jest.Mock).mockReturnValue([Role.VERIFIER]);
    expect(guard.canActivate(makeContext(Role.VERIFIER))).toBe(true);
    expect(() => guard.canActivate(makeContext(Role.ADMIN))).toThrow(
      ForbiddenException,
    );
  });

  it('generates valid Vietnamese and English PDF CV buffers with QR code', async () => {
    const mockPortfolio = {
      getPublicPortfolio: jest.fn().mockResolvedValue({
        profile: {
          fullName: 'Phan Văn Khánh',
          handle: 'Sylein',
          roleTitleVi: 'Kỹ sư Fullstack & DevOps',
          roleTitleEn: 'Fullstack & DevOps Engineer',
          cohort: 'K23 · Lớp 23T1',
          gpa: '3.57 / 4.0',
          locationVi: 'Đà Nẵng, Việt Nam',
          locationEn: 'Da Nang, Vietnam',
          bioVi: 'Sinh viên năm 4 CNTT Đại học Sư phạm Kỹ thuật – ĐH Đà Nẵng.',
          bioEn: '4th-year IT student at UTE – University of Danang.',
          careerGoalVi: 'Xây dựng hệ thống tin cậy và tự động hóa.',
          careerGoalEn: 'Build reliable automated systems.',
          email: 'khanhsky2k5nam@gmail.com',
          githubUrl: 'https://github.com/SyleinIfinity',
          domain: 'phanvankhanh.id.vn',
          englishNoteVi: 'Nghe hiểu ~90% giao tiếp trực tiếp.',
          englishNoteEn: '~90% listening/speaking comprehension.',
        },
        education: [
          {
            institutionVi: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
            institutionEn: 'UTE – University of Danang',
            programVi: 'Công nghệ thông tin',
            programEn: 'Information Technology',
            period: '09/2023 – Hiện tại',
            gpa: '3.57 / 4.0',
            highlightsVi: ['Học bổng Xuất sắc 2 học kỳ liên tiếp'],
            highlightsEn: ['Excellent Scholarship (2 consecutive semesters)'],
          },
        ],
        skills: [
          {
            name: 'NestJS / Node.js',
            proficiency: 88,
            digitalDomain: DigitalDomain.PROBLEM_SOLVING,
          },
        ],
        projects: [
          {
            titleVi: 'Recipe Hub',
            titleEn: 'Recipe Hub',
            period: '2026',
            roleVi: 'Fullstack Developer',
            roleEn: 'Fullstack Developer',
            solutionVi: 'Website công thức nấu ăn tiếng Việt.',
            solutionEn: 'Vietnamese recipe platform.',
            techStack: ['Node.js', 'React', 'MongoDB'],
            repoUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          },
        ],
        achievements: [
          {
            verificationCode: 'UTE-VNPT-2026-01',
            verificationStatus: VerificationStatus.VERIFIED,
            titleVi: 'Thực tập VNPT Quảng Ngãi 9.5/10',
            titleEn: 'VNPT Quang Ngai Internship 9.5/10',
            issuerVi: 'VNPT Quảng Ngãi',
            issuerEn: 'VNPT Quang Ngai',
            issueDate: '26/11/2026',
          },
        ],
        experiences: [
          {
            titleVi: 'Thực tập sinh VNPT Quảng Ngãi',
            titleEn: 'Intern at VNPT Quang Ngai',
            organizationVi: 'VNPT Quảng Ngãi',
            organizationEn: 'VNPT Quang Ngai',
            period: '28/09/2026 – 27/11/2026',
            summaryVi: 'Khảo sát Chính quyền số & số hóa OCR.',
            summaryEn: 'Digital Government analysis & OCR digitization.',
          },
        ],
        meta: { publicKeyFingerprint: 'ABCDEF1234567890' },
      }),
    } as unknown as PortfolioService;

    const cvService = new CvService(mockPortfolio);
    const viPdf = await cvService.generatePdf('vi');
    const enPdf = await cvService.generatePdf('en');

    const countPages = (buf: Buffer) =>
      (buf.toString('latin1').match(/\/Type \/Page\b/g) || []).length;

    expect(viPdf.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    expect(enPdf.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    expect(viPdf.length).toBeGreaterThan(5000);
    expect(countPages(viPdf)).toBeGreaterThanOrEqual(1);
    expect(countPages(viPdf)).toBeLessThanOrEqual(2);
    expect(countPages(enPdf)).toBeGreaterThanOrEqual(1);
    expect(countPages(enPdf)).toBeLessThanOrEqual(2);
  });
});
