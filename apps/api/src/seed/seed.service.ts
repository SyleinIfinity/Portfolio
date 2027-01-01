import { Injectable, Logger } from '@nestjs/common';
import {
  AchievementCategory,
  DigitalDomain,
  ExperienceType,
  ProjectStatus,
  Role,
  SkillCategory,
  VerificationStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';
import { MediaService } from '../media/media.service';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly media: MediaService,
  ) {}

  async seedIfEmpty(): Promise<void> {
    await this.media.syncInitialMediaAssets();
    const profileCount = await this.prisma.profile.count();
    const userCount = await this.prisma.user.count();
    if (profileCount > 0 && userCount >= 2) {
      this.logger.log('Database already seeded; skipping initial seed.');
      return;
    }
    await this.resetDemoData('system-seed');
  }

  async resetDemoData(actorEmail = 'system'): Promise<{
    resetAt: string;
    counts: Record<string, number>;
  }> {
    await this.media.syncInitialMediaAssets();
    const adminEmail =
      process.env.SEED_ADMIN_EMAIL || 'admin@phanvankhanh.id.vn';
    const adminPassword =
      process.env.SEED_ADMIN_PASSWORD || 'ChangeMe_Admin_2026!';
    const verifierEmail =
      process.env.SEED_VERIFIER_EMAIL || 'verifier@ute.udn.vn';
    const verifierPassword =
      process.env.SEED_VERIFIER_PASSWORD || 'ChangeMe_Verifier_2026!';
    const domain = process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn';

    const adminUser = await this.prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: 'Phan Văn Khánh',
        role: Role.ADMIN,
        title: 'Fullstack & DevOps Engineer',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(adminPassword),
      },
      create: {
        email: adminEmail,
        name: 'Phan Văn Khánh',
        role: Role.ADMIN,
        title: 'Fullstack & DevOps Engineer',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(adminPassword),
      },
    });

    const verifierUser = await this.prisma.user.upsert({
      where: { email: verifierEmail },
      update: {
        name: 'Hội đồng Xác thực · Khoa Công nghệ số',
        role: Role.VERIFIER,
        title: 'Người xác thực · Khoa Công nghệ số',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(verifierPassword),
      },
      create: {
        email: verifierEmail,
        name: 'Hội đồng Xác thực · Khoa Công nghệ số',
        role: Role.VERIFIER,
        title: 'Người xác thực · Khoa Công nghệ số',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(verifierPassword),
      },
    });

    // Clear portfolio content tables cleanly before reseeding
    await this.prisma.achievement.deleteMany();
    await this.prisma.project.deleteMany();
    await this.prisma.skill.deleteMany();
    await this.prisma.education.deleteMany();
    await this.prisma.experience.deleteMany();
    await this.prisma.blogPost.deleteMany();

    const profileData = {
      fullName: 'Phan Văn Khánh',
      handle: 'Sylein',
      roleTitleVi: 'Kỹ sư Fullstack & DevOps',
      roleTitleEn: 'Fullstack & DevOps Engineer',
      universityVi: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
      universityEn:
        'University of Technology and Education – The University of Danang',
      facultyVi: 'Khoa Công nghệ số',
      facultyEn: 'Faculty of Digital Technology',
      majorVi: 'Công nghệ thông tin',
      majorEn: 'Information Technology',
      cohort: 'K23 · Lớp 23T1',
      studentId: '23115053122114',
      gpa: '3.57 / 4.0',
      locationVi: 'Đà Nẵng, Việt Nam',
      locationEn: 'Da Nang, Vietnam',
      bioVi:
        'Phát triển phần mềm theo định hướng Fullstack & DevOps, thế mạnh ở thiết kế Backend (NestJS, Node.js, .NET, Java), quản trị hạ tầng Linux/Docker và phân tích nghiệp vụ hệ thống (BA).',
      bioEn:
        'Software engineer specializing in Fullstack & DevOps, with a strong focus on Backend architecture (NestJS, Node.js, .NET, Java), Linux/Docker operations, and business systems analysis.',
      careerGoalVi:
        'Xây dựng các hệ thống ổn định, dễ vận hành, tự động hóa triển khai và giải quyết đúng bài toán thực tế.',
      careerGoalEn:
        'Build reliable, maintainable software systems with automated deployments and practical business impact.',
      avatarUrl: '/media/avatar/avatar.jpg',
      email: 'khanhsky2k5nam@gmail.com',
      githubUrl: 'https://github.com/SyleinIfinity',
      linkedinUrl: null,
      domain,
      englishNoteVi:
        'Đọc tốt tài liệu kỹ thuật tiếng Anh; giao tiếp nghe hiểu tốt khi trao đổi trực tiếp (chưa thi chứng chỉ giấy).',
      englishNoteEn:
        'Comfortable reading upstream technical documentation and holding direct technical conversations (formal certificate not yet taken).',
      focusVi: 'Backend (NestJS, .NET, Java) · Linux/Docker · BA',
      focusEn: 'Backend (NestJS, .NET, Java) · Linux/Docker · BA',
      availabilityVi: 'Sẵn sàng cơ hội kỹ sư & dự án mới',
      availabilityEn: 'Open to engineering roles & collaborations',
      contactNoteVi:
        'Trao đổi về vị trí Fullstack/DevOps, dự án backend hoặc hợp tác sản phẩm.',
      contactNoteEn:
        'Reach out for Fullstack/DevOps roles, backend systems, or product collaboration.',
    };

    // Profile
    await this.prisma.profile.upsert({
      where: { id: 'main' },
      update: profileData,
      create: { id: 'main', ...profileData },
    });

    // Education
    await this.prisma.education.createMany({
      data: [
        {
          institutionVi: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
          institutionEn:
            'University of Technology and Education – The University of Danang',
          programVi: 'Công nghệ thông tin (Khóa 2023 – Lớp 23T1)',
          programEn: 'B.Eng. in Information Technology (Cohort 2023 – 23T1)',
          period: '09/2023 – Hiện tại',
          gpa: '3.57 / 4.0',
          highlightsVi: [
            'Học bổng Khuyến khích Học tập loại Xuất sắc 2 học kỳ liên tiếp.',
            'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (09–11/2026) đạt 9.5/10.',
            'Điểm Hoạt động Phục vụ Cộng đồng đạt 100/100 (2024–2025).',
          ],
          highlightsEn: [
            'Excellent Academic Scholarship for 2 consecutive semesters.',
            'Enterprise Internship at VNPT Quang Ngai (Sep–Nov 2026): 9.5/10.',
            '100/100 Community Service score (2024–2025).',
          ],
          courses: [
            'Cơ sở dữ liệu NoSQL',
            'Kiến trúc REST API',
            'Phân tích & Thiết kế Hệ thống',
            'Docker & Cloud Deployment',
            'Học kỳ Doanh nghiệp',
          ],
          sortOrder: 1,
        },
      ],
    });

    // Skills (mapped cleanly to both career categories & Circular 02/2025 domains)
    await this.prisma.skill.createMany({
      data: [
        {
          name: 'NestJS / Node.js & REST API',
          category: SkillCategory.TECHNICAL,
          digitalDomain: DigitalDomain.PROBLEM_SOLVING,
          proficiency: 88,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Thiết kế API chuẩn OpenAPI 3.1, phân quyền RBAC và kiểm thử tự động trong Recipe Hub và portfolio này.',
          evidenceNoteEn:
            'Built OpenAPI 3.1 APIs, RBAC guards, and automated tests in Recipe Hub and this portfolio.',
          evidenceUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          sortOrder: 1,
        },
        {
          name: 'Docker, Linux Server & CI/CD',
          category: SkillCategory.DEVOPS,
          digitalDomain: DigitalDomain.SAFETY,
          proficiency: 86,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Multi-stage Docker, Nginx/systemd, GitHub Actions CI/CD và triển khai cloud trên Google Compute Engine.',
          evidenceNoteEn:
            'Multi-stage Docker, Nginx/systemd, GitHub Actions CI/CD, and Google Compute Engine deployments.',
          evidenceUrl: 'https://github.com/SyleinIfinity/Portfolio',
          sortOrder: 2,
        },
        {
          name: 'PostgreSQL, MongoDB & SQL Server',
          category: SkillCategory.TECHNICAL,
          digitalDomain: DigitalDomain.DATA_INFO,
          proficiency: 84,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Mô hình hóa schema, Prisma migration, aggregation MongoDB (Recipe Hub) và kiểm soát chất lượng dữ liệu tại VNPT.',
          evidenceNoteEn:
            'Schema design, Prisma migrations, MongoDB aggregations (Recipe Hub), and data QA at VNPT.',
          evidenceUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          sortOrder: 3,
        },
        {
          name: 'React, TypeScript & Vite',
          category: SkillCategory.TECHNICAL,
          digitalDomain: DigitalDomain.DIGITAL_CONTENT,
          proficiency: 78,
          levelLabelVi: 'Khá tốt',
          levelLabelEn: 'Solid',
          evidenceNoteVi:
            'Xây dựng SPA responsive tích hợp REST API thời gian thực (Recipe Hub, DoctorFinder, phanvankhanh.id.vn).',
          evidenceNoteEn:
            'Built responsive SPAs powered by live REST APIs across Recipe Hub, DoctorFinder, and phanvankhanh.id.vn.',
          evidenceUrl: 'https://recipe-hub-taupe-one.vercel.app',
          sortOrder: 4,
        },
        {
          name: 'Phân tích Nghiệp vụ (BA) & Đặc tả',
          category: SkillCategory.BA_SOFT,
          digitalDomain: DigitalDomain.DIGITAL_CONTENT,
          proficiency: 85,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Khảo sát hệ sinh thái Chính quyền số VNPT Quảng Ngãi (iGate, iOffice, IOC), viết tài liệu đặc tả & ERD.',
          evidenceNoteEn:
            'Analyzed VNPT Quang Ngai digital government systems (iGate, iOffice, IOC) and authored specs & ERDs.',
          evidenceUrl: '/activity',
          sortOrder: 5,
        },
        {
          name: '.NET & Java Spring Boot',
          category: SkillCategory.TECHNICAL,
          digitalDomain: DigitalDomain.PROBLEM_SOLVING,
          proficiency: 80,
          levelLabelVi: 'Khá tốt',
          levelLabelEn: 'Solid',
          evidenceNoteVi:
            'Phụ trách Backend REST API và triển khai thực tế cho DoctorFinder và WebPC.',
          evidenceNoteEn:
            'Owned backend REST APIs and production rollout for DoctorFinder and WebPC.',
          evidenceUrl: 'https://github.com/SyleinIfinity/Webpc-java',
          sortOrder: 6,
        },
        {
          name: 'Quản lý Nhóm & Git Flow',
          category: SkillCategory.BA_SOFT,
          digitalDomain: DigitalDomain.COMM_COLLAB,
          proficiency: 87,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Team Leader đồ án DoctorFinder và WebPC; chia sprint, thống nhất API contract và review code.',
          evidenceNoteEn:
            'Led DoctorFinder and WebPC squads, managing sprints, API contracts, and code reviews.',
          evidenceUrl: 'https://github.com/SyleinIfinity/DAPM-22-DoctorFinderWeb',
          sortOrder: 7,
        },
        {
          name: 'Bảo mật & Chữ ký số (Ed25519 / SHA-256)',
          category: SkillCategory.DEVOPS,
          digitalDomain: DigitalDomain.SAFETY,
          proficiency: 82,
          levelLabelVi: 'Khá tốt',
          levelLabelEn: 'Solid',
          evidenceNoteVi:
            'Triển khai scrypt, JWT + RBAC, chữ ký số Ed25519 và kiểm tra toàn vẹn tệp SHA-256.',
          evidenceNoteEn:
            'Implemented scrypt hashing, JWT + RBAC, Ed25519 signatures, and SHA-256 file integrity checks.',
          evidenceUrl: '/verify/UTE-VNPT-2026-01',
          sortOrder: 8,
        },
        {
          name: 'Tiếng Anh Kỹ thuật & Giao tiếp',
          category: SkillCategory.LANGUAGE,
          digitalDomain: DigitalDomain.COMM_COLLAB,
          proficiency: 82,
          levelLabelVi: 'Giao tiếp tốt',
          levelLabelEn: 'Working proficiency',
          evidenceNoteVi:
            'Đọc trực tiếp tài liệu gốc, giao tiếp kỹ thuật với người nước ngoài và duy trì portfolio song ngữ.',
          evidenceNoteEn:
            'Reads upstream docs directly, communicates in live technical discussions, and maintains this bilingual site.',
          evidenceUrl: '/',
          sortOrder: 9,
        },
        {
          name: 'Ứng dụng AI & Tự động hóa OCR',
          category: SkillCategory.DEVOPS,
          digitalDomain: DigitalDomain.AI_APPLICATION,
          proficiency: 83,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Phát triển ai-story-studio (multi-agent + FFmpeg) và tự động hóa OCR số hóa tài liệu tại VNPT.',
          evidenceNoteEn:
            'Built ai-story-studio (multi-agent + FFmpeg) and OCR document automation workflows at VNPT.',
          evidenceUrl: 'https://github.com/SyleinIfinity/ai-story-studio',
          sortOrder: 10,
        },
      ],
    });

    // Projects (shipped first, VeloAxis honestly IN_PROGRESS & last)
    await this.prisma.project.createMany({
      data: [
        {
          slug: 'recipe-hub',
          titleVi: 'Recipe Hub',
          titleEn: 'Recipe Hub',
          period: '2026',
          roleVi: 'Fullstack & DevOps',
          roleEn: 'Fullstack & DevOps',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Cần một nền tảng công thức nấu ăn tiếng Việt có quy trình bản nháp/kiểm duyệt, tìm theo nguyên liệu và lập thực đơn tuần.',
          problemEn:
            'Needed a Vietnamese recipe platform supporting draft moderation, ingredient search, and weekly meal planning.',
          solutionVi:
            'Monorepo npm workspaces (React + Vite, Express + MongoDB), đặc tả OpenAPI 3.1, upload Cloudinary và kiểm thử Vitest + Playwright E2E.',
          solutionEn:
            'Built an npm workspaces monorepo (React + Vite, Express + MongoDB) with OpenAPI 3.1, Cloudinary media, and Vitest + Playwright E2E tests.',
          architectureNotesVi:
            'Backend Express tách lớp theo domain (recipes, auth, moderation, aggregation); MongoDB chạy container riêng cho dev/test; triển khai production lên Render & Vercel.',
          architectureNotesEn:
            'Domain-layered Express API (recipes, auth, moderation, aggregations), isolated Docker MongoDB instances for dev/test, deployed on Render & Vercel.',
          architectureMermaid:
            'flowchart LR\n  Web[React + Vite] --> API[Express + OpenAPI]\n  API --> Mongo[(MongoDB)]\n  API --> Cloud[Cloudinary]',
          impactVi:
            'Hoàn thiện end-to-end luồng người dùng và quản trị, chạy công khai ổn định trên Vercel kèm CI tự động.',
          impactEn:
            'Shipped live public web app with moderation dashboard, automated CI tests, and API docs.',
          teamSize: 'Cá nhân (Solo Developer)',
          responsibilitiesVi: [
            'Thiết kế toàn bộ schema MongoDB (công thức, nguyên liệu, người dùng, kiểm duyệt, thực đơn tuần) và xây dựng aggregation pipeline.',
            'Viết Backend REST API theo đặc tả OpenAPI 3.1, xử lý xác thực session, phân quyền kiểm duyệt và upload media Cloudinary.',
            'Xây dựng giao diện React + Vite responsive cho luồng soạn thảo bản nháp/xuất bản, tìm kiếm theo nguyên liệu và danh sách đi chợ.',
            'Thiết lập môi trường Docker Compose (MongoDB tách riêng dev/test), viết test Vitest/Playwright E2E và triển khai Render + Vercel.',
          ],
          responsibilitiesEn: [
            'Designed MongoDB schemas (recipes, ingredients, users, moderation, weekly plans) and aggregation pipelines.',
            'Built OpenAPI 3.1 REST APIs covering session auth, moderation workflows, and Cloudinary media uploads.',
            'Developed responsive React + Vite UI for draft/publish editing, ingredient search, and auto-generated grocery lists.',
            'Configured isolated Docker Compose dev/test databases, Vitest/Playwright E2E tests, and Render + Vercel deployment.',
          ],
          deliverablesVi: [
            'Ứng dụng web công khai trên Vercel kèm dashboard quản trị/kiểm duyệt',
            'Tài liệu hợp đồng API chuẩn OpenAPI 3.1',
            'Bộ kiểm thử tự động Vitest & Playwright E2E chạy trong CI',
            'Cấu hình Docker Compose tái lập nhanh môi trường dev/test',
          ],
          deliverablesEn: [
            'Live public web app on Vercel with moderation dashboard',
            'OpenAPI 3.1 contract documentation',
            'Automated Vitest & Playwright E2E test suites in CI',
            'Reproducible Docker Compose dev/test setup',
          ],
          challengesVi: [
            'Đồng bộ trạng thái bản nháp / chờ duyệt / xuất bản mà không làm rò rỉ dữ liệu chưa kiểm duyệt ra trang công khai.',
            'Tối ưu truy vấn lọc theo nhiều nguyên liệu và tổng hợp thống kê trên MongoDB.',
          ],
          challengesEn: [
            'Keeping draft/pending/published states cleanly isolated from public discovery queries.',
            'Optimizing multi-ingredient filtering and analytics aggregations in MongoDB.',
          ],
          lessonsVi:
            'Viết OpenAPI contract và tách DB test bằng Docker ngay từ đầu giúp giảm mạnh lỗi tích hợp giữa Frontend và Backend.',
          lessonsEn:
            'Defining OpenAPI contracts and isolated Docker test databases early dramatically reduces integration regressions.',
          techStack: [
            'Node.js',
            'Express',
            'MongoDB',
            'React',
            'Vite',
            'OpenAPI 3.1',
            'Docker',
            'Playwright',
          ],
          digitalDomains: [
            DigitalDomain.DATA_INFO,
            DigitalDomain.DIGITAL_CONTENT,
            DigitalDomain.PROBLEM_SOLVING,
            DigitalDomain.SAFETY,
          ],
          repoUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          liveUrl: 'https://recipe-hub-taupe-one.vercel.app',
          evidenceUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          featured: true,
          sortOrder: 1,
        },
        {
          slug: 'doctorfinder',
          titleVi: 'DoctorFinder',
          titleEn: 'DoctorFinder',
          period: '02/2026 – 05/2026',
          roleVi: 'Team Leader · Backend & Cloud',
          roleEn: 'Team Leader · Backend & Cloud',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Đồng bộ dữ liệu bác sĩ và lịch khám giữa cả ứng dụng Web và di động Android trên một nguồn API duy nhất.',
          problemEn:
            'Unify doctor profile lookup and schedules across both Web and Android clients through a single API.',
          solutionVi:
            'Thiết kế Backend REST API bằng .NET, điều phối team Web (React/TypeScript) và Android (Java), triển khai lên Google Cloud Compute Engine.',
          solutionEn:
            'Architected the .NET REST API, coordinated Web (React/TS) and Android (Java) teams, and deployed on Google Cloud Compute Engine.',
          architectureNotesVi:
            'Một API trung tâm trên máy chủ Linux GCE phục vụ đồng thời Web Frontend và ứng dụng Android qua hợp đồng JSON thống nhất.',
          architectureNotesEn:
            'Central Linux GCE REST API serving both Web and Android clients via shared JSON contracts.',
          architectureMermaid:
            'flowchart LR\n  Web[React Web] --> API[.NET API on GCE]\n  Android[Android App] --> API\n  API --> DB[(SQL DB)]',
          impactVi:
            'Vận hành đa nền tảng thực tế trên cloud, bàn giao đúng tiến độ đồ án chuyên ngành.',
          impactEn:
            'Delivered live multi-client cloud deployment on schedule.',
          teamSize: 'Team Leader · Nhóm đa nền tảng (Web + Android + Backend)',
          responsibilitiesVi: [
            'Điều phối tiến độ nhóm theo sprint ngắn, phân rã đầu việc rõ ràng giữa Backend, Web Frontend và Android.',
            'Trực tiếp thiết kế kiến trúc CSDL, hợp đồng REST API JSON thống nhất cho cả Web và Android.',
            'Phát triển toàn bộ Backend REST API bằng .NET và xử lý các nghiệp vụ tra cứu bác sĩ, lịch khám.',
            'Cấu hình máy chủ Linux trên Google Cloud Compute Engine, triển khai Backend production và kết nối với Web Vercel.',
          ],
          responsibilitiesEn: [
            'Led cross-functional sprints, coordinating deliverables across Backend, Web Frontend, and Android streams.',
            'Designed relational database schema and unified JSON REST API contracts shared by Web and Android clients.',
            'Implemented the full .NET Backend REST API for doctor search and appointment schedules.',
            'Provisioned Linux server on Google Cloud Compute Engine, deployed production API, and wired the Vercel web app.',
          ],
          deliverablesVi: [
            'Backend .NET REST API chạy công khai trên Google Cloud Compute Engine',
            'Website tra cứu bác sĩ (React/TypeScript) tích hợp API thật',
            'Ứng dụng Android (Java) dùng chung nguồn API với Web',
            'Tài liệu API và quy trình deploy cloud lặp lại được',
          ],
          deliverablesEn: [
            'Live .NET REST API hosted on Google Cloud Compute Engine',
            'React/TypeScript web frontend connected to live API',
            'Android Java client sharing the same backend contracts',
            'API specifications and repeatable cloud deployment notes',
          ],
          challengesVi: [
            'Giữ payload và quy tắc xác thực đồng nhất giữa Web trình duyệt và ứng dụng Android.',
            'Đảm bảo máy chủ cloud ổn định, xử lý CORS và cấu hình mạng khi kết nối từ nhiều client khác nhau.',
          ],
          challengesEn: [
            'Keeping API payloads and error formats consistent between browser Web and native Android.',
            'Stabilizing cloud deployment, CORS policy, and network routing across client environments.',
          ],
          lessonsVi:
            'Thống nhất hợp đồng API sớm là chìa khóa để nhiều platform phát triển song song mà không phải đợi nhau.',
          lessonsEn:
            'Locking API contracts early lets Web and Mobile teams build in parallel without blocking each other.',
          techStack: [
            '.NET',
            'REST API',
            'React',
            'TypeScript',
            'Android',
            'Google Cloud',
          ],
          digitalDomains: [
            DigitalDomain.COMM_COLLAB,
            DigitalDomain.PROBLEM_SOLVING,
            DigitalDomain.SAFETY,
          ],
          repoUrl: 'https://github.com/SyleinIfinity/DAPM-22-DoctorFinderWeb',
          liveUrl: 'https://dapm-22-doctorfinderweb.vercel.app',
          evidenceUrl: 'https://github.com/SyleinIfinity/DAPM-22-DoctorFinderApp',
          featured: true,
          sortOrder: 2,
        },
        {
          slug: 'webpc-ecommerce',
          titleVi: 'WebPC E-commerce',
          titleEn: 'WebPC E-commerce',
          period: '09/2025 – 12/2025',
          roleVi: 'Team Leader · Backend',
          roleEn: 'Team Leader · Backend',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Xây dựng hệ thống bán linh kiện máy tính trọn gói từ quản lý danh mục, đơn hàng đến tích hợp và deploy thực tế.',
          problemEn:
            'Deliver a complete computer hardware e-commerce flow covering catalog, orders, API integration, and deployment.',
          solutionVi:
            'Phụ trách Backend (.NET/Java REST API), nghiệp vụ đơn hàng, kiểm thử và điều phối tích hợp trọn bộ 3 tầng.',
          solutionEn:
            'Owned backend REST APIs (.NET/Java), order logic, testing, and full 3-tier integration rollout.',
          architectureNotesVi:
            'Kiến trúc tách biệt Frontend – REST API – Database, chú trọng toàn vẹn giao dịch và khả năng triển khai lặp lại.',
          architectureNotesEn:
            'Clean 3-tier separation (Frontend, REST API, SQL Database) focused on transaction integrity and repeatable deployment.',
          architectureMermaid:
            'flowchart LR\n  Web[Storefront UI] --> API[.NET / Java REST API]\n  API --> DB[(SQL Database)]',
          impactVi:
            'Vận hành ổn định đồng bộ Backend, Database và Frontend trong môi trường thực tế.',
          impactEn:
            'Operated all three tiers reliably in a live deployment environment.',
          teamSize: 'Team Leader · Nhóm đồ án Web thương mại điện tử',
          responsibilitiesVi: [
            'Phụ trách chính toàn bộ Backend (.NET/Java REST API), thiết kế mô hình dữ liệu danh mục linh kiện, giỏ hàng và đơn hàng.',
            'Xây dựng nghiệp vụ xử lý đơn hàng, kiểm thử tích hợp API và trực tiếp fix lỗi phát sinh.',
            'Điều phối nhóm Frontend ghép nối API, thống nhất luồng dữ liệu và chuẩn phản hồi lỗi.',
            'Trực tiếp đóng gói và triển khai đồng bộ cả 3 tầng Backend, Database và Frontend ra môi trường chạy thật.',
          ],
          responsibilitiesEn: [
            'Owned Backend architecture (.NET/Java REST API) covering hardware catalog, cart, and order models.',
            'Built core order workflows, executed API testing, and resolved integration defects.',
            'Coordinated Frontend team integration, response schemas, and validation rules.',
            'Deployed and verified all three tiers (Backend, Database, Frontend) together in live operation.',
          ],
          deliverablesVi: [
            'Hệ thống Backend REST API quản lý sản phẩm, giỏ hàng và đơn hàng',
            'Cơ sở dữ liệu SQL chuẩn hóa quan hệ',
            'Bản triển khai đồng bộ 3 tầng Backend – DB – Frontend',
          ],
          deliverablesEn: [
            'Backend REST API for catalog, cart, and order management',
            'Normalized SQL relational database schema',
            'Integrated 3-tier Backend – DB – Frontend deployment',
          ],
          challengesVi: [
            'Đảm bảo toàn vẹn dữ liệu giữa giỏ hàng, tồn kho và trạng thái đơn hàng khi nhiều thao tác liên tiếp.',
            'Phối hợp sửa lỗi nhanh khi Backend và Frontend tích hợp sát hạn bàn giao.',
          ],
          challengesEn: [
            'Preserving data consistency across cart, inventory, and order transitions.',
            'Rapid triage during tight Backend–Frontend integration cycles.',
          ],
          lessonsVi:
            'Kiểm thử luồng đặt hàng và chuẩn hóa mã lỗi HTTP giúp tiết kiệm rất nhiều thời gian khi ghép nối Frontend.',
          lessonsEn:
            'Standardized HTTP error payloads and end-to-end order tests save hours during frontend integration.',
          techStack: ['.NET', 'Java', 'JavaScript', 'REST API', 'SQL'],
          digitalDomains: [
            DigitalDomain.PROBLEM_SOLVING,
            DigitalDomain.COMM_COLLAB,
            DigitalDomain.DATA_INFO,
          ],
          repoUrl: 'https://github.com/SyleinIfinity/Webpc-java',
          liveUrl: null,
          evidenceUrl: 'https://github.com/SyleinIfinity/Webpc-java',
          featured: true,
          sortOrder: 3,
        },
        {
          slug: 'veloaxis',
          titleVi: 'VeloAxis',
          titleEn: 'VeloAxis',
          period: '12/2026 – Hiện tại',
          roleVi: 'Fullstack & DevOps',
          roleEn: 'Fullstack & DevOps',
          status: ProjectStatus.IN_PROGRESS,
          problemVi:
            'Dự án cá nhân đang ở giai đoạn khởi tạo repository và định hình kiến trúc ban đầu.',
          problemEn:
            'Personal project currently at initial repository setup and architecture planning.',
          solutionVi:
            'Đã tạo repository công khai trên GitHub để phát triển theo từng mốc rõ ràng.',
          solutionEn:
            'Initialized public GitHub repository for iterative development.',
          architectureNotesVi:
            'Hiện chưa công bố tính năng hay mã nguồn hoàn chỉnh; thông tin kỹ thuật sẽ được cập nhật khi có bản build đầu tiên.',
          architectureNotesEn:
            'Repository currently contains initial setup only; architecture details will follow the first milestone.',
          architectureMermaid: null,
          impactVi: 'Đang phát triển.',
          impactEn: 'Work in progress.',
          teamSize: 'Cá nhân (Đang khởi tạo)',
          responsibilitiesVi: [
            'Khởi tạo repository công khai trên GitHub và theo dõi tiến độ theo từng mốc.',
          ],
          responsibilitiesEn: [
            'Initialized the public GitHub repository to track upcoming milestones.',
          ],
          deliverablesVi: ['Repository GitHub khởi tạo'],
          deliverablesEn: ['Initial GitHub repository'],
          challengesVi: [],
          challengesEn: [],
          lessonsVi: '',
          lessonsEn: '',
          techStack: ['GitHub'],
          digitalDomains: [DigitalDomain.PROBLEM_SOLVING],
          repoUrl: 'https://github.com/SyleinIfinity/VeloAxis',
          liveUrl: null,
          evidenceUrl: 'https://github.com/SyleinIfinity/VeloAxis',
          featured: false,
          sortOrder: 4,
        },
      ],
    });

    // Credentials / Achievements (keep exact verification codes & VNPT scan SHA-256)
    const vnptInput = {
      verificationCode: 'UTE-VNPT-2026-01',
      titleVi: 'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (Điểm 9.5/10)',
      issuerVi:
        'Viễn thông Quảng Ngãi – Chi nhánh Tập đoàn Bưu chính Viễn thông Việt Nam (VNPT)',
      issueDate: '26/11/2026',
      evidenceFilePath: '/media/credentials/vnpt-2026/vnpt-eval-p1.jpg',
    };
    const vnptSha = this.crypto.computeAchievementEvidenceHash(vnptInput);
    const vnptSig = this.crypto.signAchievement({
      verificationCode: vnptInput.verificationCode,
      titleVi: vnptInput.titleVi,
      issuerVi: vnptInput.issuerVi,
      issueDate: vnptInput.issueDate,
      evidenceSha256: vnptSha,
    });

    const scholarInput = {
      verificationCode: 'UTE-SCHOLAR-2025-01',
      titleVi: 'Học bổng Khuyến khích Học tập loại Xuất sắc (2 học kỳ liên tiếp)',
      issuerVi: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
      issueDate: '2025–2026',
      evidenceFilePath: null,
    };
    const scholarSha = this.crypto.computeAchievementEvidenceHash(scholarInput);
    const scholarSig = this.crypto.signAchievement({
      verificationCode: scholarInput.verificationCode,
      titleVi: scholarInput.titleVi,
      issuerVi: scholarInput.issuerVi,
      issueDate: scholarInput.issueDate,
      evidenceSha256: scholarSha,
    });

    await this.prisma.achievement.createMany({
      data: [
        {
          verificationCode: vnptInput.verificationCode,
          titleVi: vnptInput.titleVi,
          titleEn:
            'Enterprise Internship Completion at VNPT Quang Ngai (9.5/10)',
          issuerVi: vnptInput.issuerVi,
          issuerEn: 'VNPT Quang Ngai – Vietnam Posts and Telecommunications Group',
          issueDate: vnptInput.issueDate,
          category: AchievementCategory.INTERNSHIP,
          digitalDomain: DigitalDomain.DATA_INFO,
          descriptionVi:
            'Phiếu nhận xét chính thức có dấu đỏ VNPT Quảng Ngãi (ký ngày 26/11/2026): đánh giá 9.5/10 về tinh thần trách nhiệm, kiểm soát chất lượng dữ liệu, số hóa tài liệu và khảo sát hệ thống Chính quyền số.',
          descriptionEn:
            'Official stamped evaluation from VNPT Quang Ngai (26/11/2026) rating 9.5/10 for ownership, data QA, document digitization, and Digital Government analysis.',
          officialUrl: 'https://vnpt.com.vn',
          evidenceFilePath: '/media/credentials/vnpt-2026/vnpt-eval-p1.jpg',
          evidenceGallery: [
            '/media/credentials/vnpt-2026/vnpt-eval-p1.jpg',
            '/media/credentials/vnpt-2026/vnpt-eval-p2.jpg',
          ],
          evidenceSha256: vnptSha,
          verificationStatus: VerificationStatus.VERIFIED,
          verifiedById: verifierUser.id,
          verifiedAt: new Date('2026-12-28T09:00:00.000Z'),
          signatureEd25519: vnptSig,
          verifierNote:
            'Đã đối chiếu ảnh scan Phiếu nhận xét có dấu đỏ VNPT Quảng Ngãi (2 trang, 9.5/10).',
          sortOrder: 1,
        },
        {
          verificationCode: scholarInput.verificationCode,
          titleVi: scholarInput.titleVi,
          titleEn: 'Excellent Academic Scholarship (2 Consecutive Semesters)',
          issuerVi: scholarInput.issuerVi,
          issuerEn:
            'University of Technology and Education – The University of Danang',
          issueDate: scholarInput.issueDate,
          category: AchievementCategory.SCHOLARSHIP,
          digitalDomain: DigitalDomain.PROBLEM_SOLVING,
          descriptionVi:
            'Duy trì GPA tích lũy 3.57/4.0 ngành Công nghệ thông tin và nhận Học bổng Xuất sắc trong 2 học kỳ liên tiếp.',
          descriptionEn:
            'Maintained a 3.57/4.0 cumulative GPA in IT and received Excellent Academic Scholarships for two consecutive semesters.',
          officialUrl: 'https://ute.udn.vn',
          evidenceFilePath: null,
          evidenceGallery: [],
          evidenceSha256: scholarSha,
          verificationStatus: VerificationStatus.VERIFIED,
          verifiedById: verifierUser.id,
          verifiedAt: new Date('2026-12-28T09:15:00.000Z'),
          signatureEd25519: scholarSig,
          verifierNote: 'Đã đối chiếu bảng điểm học tập (GPA 3.57/4.0).',
          sortOrder: 2,
        },
      ],
    });

    // Experiences
    await this.prisma.experience.createMany({
      data: [
        {
          titleVi: 'Thực tập sinh Chuyển đổi số & Xử lý dữ liệu',
          titleEn: 'Digital Government & Data Intern',
          organizationVi: 'VNPT Quảng Ngãi',
          organizationEn: 'VNPT Quang Ngai',
          type: ExperienceType.INTERNSHIP,
          period: '09/2026 – 11/2026',
          year: 2026,
          summaryVi:
            'Khảo sát hệ sinh thái Chính quyền số tỉnh Quảng Ngãi và tham gia số hóa, OCR, kiểm soát chất lượng tài liệu doanh nghiệp (đạt 9.5/10).',
          summaryEn:
            'Analyzed Quang Ngai Digital Government systems and executed PDF/OCR digitization and QA pipelines (9.5/10 evaluation).',
          highlightsVi: [
            'Phân tích kiến trúc và luồng dữ liệu VNPT Portal, iGate, C-QUANGNGAI, iOffice, eCabinet và IOC.',
            'Tự động hóa tách/phân loại PDF hàng loạt, chuyển đổi OCR và rà soát sai sót hai bước.',
            'Tuân thủ quy trình bảo mật dữ liệu nội bộ và báo cáo định kỳ.',
          ],
          highlightsEn: [
            'Mapped architecture and workflows across VNPT Portal, iGate, C-QUANGNGAI, iOffice, eCabinet, and IOC.',
            'Automated batch PDF splitting, OCR conversion, and two-step quality checks.',
            'Followed enterprise confidentiality procedures and team reporting.',
          ],
          evidenceUrl: '/verify/UTE-VNPT-2026-01',
          sortOrder: 1,
        },
        {
          titleVi: 'Project Team Leader – Đồ án Phần mềm',
          titleEn: 'Project Team Leader – Software Engineering Projects',
          organizationVi: 'Khoa Công nghệ số · ĐH Sư phạm Kỹ thuật (ĐH Đà Nẵng)',
          organizationEn: 'UTE – University of Danang',
          type: ExperienceType.LEADERSHIP,
          period: '09/2025 – 05/2026',
          year: 2025,
          summaryVi:
            'Dẫn dắt nhóm phát triển DoctorFinder và WebPC: thiết kế REST API, xây dựng Backend và trực tiếp triển khai lên Google Cloud Compute Engine.',
          summaryEn:
            'Led DoctorFinder and WebPC teams: REST API design, backend implementation, and Google Cloud Compute Engine deployment.',
          highlightsVi: [
            'Chia sprint ngắn, đồng bộ hợp đồng API giữa Backend, Web và Android.',
            'Cấu hình máy chủ Linux, cơ sở dữ liệu và vận hành bản chạy công khai.',
          ],
          highlightsEn: [
            'Coordinated short sprints and shared API contracts across Backend, Web, and Android.',
            'Configured Linux servers, databases, and public cloud deployments.',
          ],
          evidenceUrl: '/projects',
          sortOrder: 2,
        },
        {
          titleVi: 'Hoạt động Cộng đồng, Đoàn – Hội & CLB Tiếng Anh',
          titleEn: 'Community, Youth Union & English Club',
          organizationVi: 'ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
          organizationEn: 'UTE – University of Danang',
          type: ExperienceType.VOLUNTEER,
          period: '2024 – 2025',
          year: 2024,
          summaryVi:
            'Tham gia các hoạt động tình nguyện, học thuật và kết nối sinh viên, đạt tối đa 100/100 điểm phục vụ cộng đồng.',
          summaryEn:
            'Contributed to volunteering, campus events, and English club sessions, achieving a 100/100 community score.',
          highlightsVi: [
            'Ra quân Chủ nhật Xanh (2024 & 2025) và đón Tân sinh viên Khoa Công nghệ số.',
            'Tham gia chuỗi chương trình CLB Tiếng Anh UEC và Talkshow SEIZE THE DAY.',
          ],
          highlightsEn: [
            'Joined Green Sunday campaigns (2024 & 2025) and Freshman welcoming.',
            'Attended UEC English Club workshops and SEIZE THE DAY talkshow.',
          ],
          evidenceUrl: null,
          sortOrder: 3,
        },
      ],
    });

    // Engineering Notes / Blog
    await this.prisma.blogPost.createMany({
      data: [
        {
          slug: 'devops-tu-do-an-den-production',
          titleVi:
            'Từ đồ án đến production: triển khai sạch với systemd, Nginx và Docker',
          titleEn:
            'From Project to Production: Clean Deployments with systemd, Nginx & Docker',
          excerptVi:
            'Những bài học thực tế khi đưa backend NestJS và PostgreSQL chạy ổn định trên máy chủ Linux NAT với chi phí tối thiểu.',
          excerptEn:
            'Practical lessons running NestJS and PostgreSQL reliably on a low-cost NAT Linux VPS behind Cloudflare.',
          contentVi:
            'Khoảng cách lớn nhất giữa ứng dụng chạy trên máy cá nhân và sản phẩm vận hành thật nằm ở khả năng tái lập và kiểm soát. Khi tách biệt biến môi trường khỏi mã nguồn, dùng script deploy idempotent, bật health check và tự động chạy migration trước khi start service, việc cập nhật hay khôi phục sự cố trở nên nhanh gọn và ít rủi ro hơn hẳn.\n\nDù dùng Docker Compose hay native systemd + Nginx, điều quan trọng vẫn là giữ cấu hình rõ ràng, giới hạn quyền truy cập DB ở localhost và luôn kiểm chứng endpoint thật sau mỗi lần deploy.',
          contentEn:
            'The biggest gap between local code and real production software is repeatability. Separating secrets from source control, writing idempotent deploy scripts, running migrations safely before boot, and keeping health checks simple make updates and rollbacks predictable.\n\nWhether running Docker Compose or native systemd + Nginx, keep configs readable, bind PostgreSQL to localhost, and verify live HTTPS endpoints after every release.',
          tags: ['DevOps', 'Linux', 'Nginx', 'PostgreSQL'],
          published: true,
          publishedAt: new Date('2026-12-27T08:00:00.000Z'),
        },
        {
          slug: 'goc-nhin-ba-chinh-quyen-so-vnpt-quang-ngai',
          titleVi:
            'Bài học BA từ VNPT Quảng Ngãi: chất lượng dữ liệu quyết định hệ thống',
          titleEn:
            'BA Notes from VNPT Quang Ngai: Data Quality Makes or Breaks Platforms',
          excerptVi:
            'Ghi chép ngắn về cách iGate, iOffice và IOC liên thông dữ liệu — và lý do rà soát đầu vào quan trọng hơn mọi giao diện đẹp.',
          excerptEn:
            'Field notes on how iGate, iOffice, and IOC exchange data — and why input verification matters more than UI polish.',
          contentVi:
            'Khi trực tiếp tham gia số hóa, OCR và rà soát tài liệu tại VNPT Quảng Ngãi song song với khảo sát hệ sinh thái Chính quyền số, bài học rõ ràng nhất là: hệ thống có hiện đại đến đâu vẫn phụ thuộc trực tiếp vào độ sạch của dữ liệu đầu vào.\n\nQuy trình kiểm tra hai bước trước khi bàn giao là cảm hứng trực tiếp để mình xây dựng cơ chế kiểm tra toàn vẹn tệp SHA-256 và chữ ký số Ed25519 cho phần chứng chỉ trên trang này.',
          contentEn:
            'Working on PDF/OCR digitization and QA at VNPT Quang Ngai reinforced one simple rule: downstream analytics and digital government workflows are only as reliable as the input data.\n\nThat two-step verification mindset inspired the SHA-256 integrity check and Ed25519 signature support powering the credentials section on this site.',
          tags: ['Business Analysis', 'VNPT', 'Data QA'],
          published: true,
          publishedAt: new Date('2026-12-20T08:00:00.000Z'),
        },
      ],
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: adminUser.id,
        actorEmail,
        actorRole: Role.ADMIN,
        action: 'RESET_DEMO',
        entityType: 'SYSTEM',
        entityId: 'seed',
        summary: 'Khởi tạo / đồng bộ bộ dữ liệu hồ sơ mặc định.',
      },
    });

    return {
      resetAt: new Date().toISOString(),
      counts: {
        education: 1,
        skills: 10,
        projects: 4,
        achievements: 3,
        experiences: 3,
        blogPosts: 2,
      },
    };
  }
}
