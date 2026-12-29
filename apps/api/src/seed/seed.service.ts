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

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  async seedIfEmpty(): Promise<void> {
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
        title: 'Chủ hồ sơ · Fullstack & DevOps Engineer',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(adminPassword),
      },
      create: {
        email: adminEmail,
        name: 'Phan Văn Khánh',
        role: Role.ADMIN,
        title: 'Chủ hồ sơ · Fullstack & DevOps Engineer',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(adminPassword),
      },
    });

    const verifierUser = await this.prisma.user.upsert({
      where: { email: verifierEmail },
      update: {
        name: 'Hội đồng Xác thực Minh chứng (Demo)',
        role: Role.VERIFIER,
        title: 'Người xác thực · Khoa Công nghệ số',
        organization: 'Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
        passwordHash: this.crypto.hashPassword(verifierPassword),
      },
      create: {
        email: verifierEmail,
        name: 'Hội đồng Xác thực Minh chứng (Demo)',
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

    // M1: Profile
    await this.prisma.profile.upsert({
      where: { id: 'main' },
      update: {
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
          'Sinh viên năm 4 ngành Công nghệ thông tin (K23 – 23T1, GPA 3.57/4.0) định hướng Fullstack với thế mạnh Backend (NestJS, Node.js, .NET, Java), DevOps, quản trị máy chủ Linux/Cloud và phân tích nghiệp vụ hệ thống (BA). Đã hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi với điểm đánh giá 9.5/10.',
        bioEn:
          'Fourth-year Information Technology student at UTE – University of Danang (K23 · 23T1, GPA 3.57/4.0) focused on Fullstack engineering with strengths in Backend (NestJS, Node.js, .NET, Java), DevOps, Linux/Cloud server administration, and Business Analysis. Completed Enterprise Internship at VNPT Quang Ngai with a 9.5/10 evaluation.',
        careerGoalVi:
          'Xây dựng và vận hành các hệ thống phần mềm tin cậy, dễ kiểm chứng, tự động hóa CI/CD và gắn chặt kiến trúc kỹ thuật với bài toán nghiệp vụ thực tế.',
        careerGoalEn:
          'Architect, ship, and operate reliable software systems with automated CI/CD, cryptographic verifiability, and strong alignment between business requirements and infrastructure.',
        avatarUrl: '/assets/avatar.jpg',
        email: 'khanhsky2k5nam@gmail.com',
        githubUrl: 'https://github.com/SyleinIfinity',
        linkedinUrl: null,
        domain,
        englishNoteVi:
          'Giao tiếp & nghe hiểu ~90% khi đối thoại kỹ thuật trực tiếp với người nước ngoài (tự đánh giá thực tế, chưa thi chứng chỉ giấy).',
        englishNoteEn:
          '~90% practical listening and spoken comprehension in technical conversations with international peers (honest self-assessment; formal certificate not yet taken).',
      },
      create: {
        id: 'main',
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
          'Sinh viên năm 4 ngành Công nghệ thông tin (K23 – 23T1, GPA 3.57/4.0) định hướng Fullstack với thế mạnh Backend (NestJS, Node.js, .NET, Java), DevOps, quản trị máy chủ Linux/Cloud và phân tích nghiệp vụ hệ thống (BA). Đã hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi với điểm đánh giá 9.5/10.',
        bioEn:
          'Fourth-year Information Technology student at UTE – University of Danang (K23 · 23T1, GPA 3.57/4.0) focused on Fullstack engineering with strengths in Backend (NestJS, Node.js, .NET, Java), DevOps, Linux/Cloud server administration, and Business Analysis. Completed Enterprise Internship at VNPT Quang Ngai with a 9.5/10 evaluation.',
        careerGoalVi:
          'Xây dựng và vận hành các hệ thống phần mềm tin cậy, dễ kiểm chứng, tự động hóa CI/CD và gắn chặt kiến trúc kỹ thuật với bài toán nghiệp vụ thực tế.',
        careerGoalEn:
          'Architect, ship, and operate reliable software systems with automated CI/CD, cryptographic verifiability, and strong alignment between business requirements and infrastructure.',
        avatarUrl: '/assets/avatar.jpg',
        email: 'khanhsky2k5nam@gmail.com',
        githubUrl: 'https://github.com/SyleinIfinity',
        linkedinUrl: null,
        domain,
        englishNoteVi:
          'Giao tiếp & nghe hiểu ~90% khi đối thoại kỹ thuật trực tiếp với người nước ngoài (tự đánh giá thực tế, chưa thi chứng chỉ giấy).',
        englishNoteEn:
          '~90% practical listening and spoken comprehension in technical conversations with international peers (honest self-assessment; formal certificate not yet taken).',
      },
    });

    // M2: Education
    await this.prisma.education.createMany({
      data: [
        {
          institutionVi: 'Trường Đại học Sư phạm Kỹ thuật – Đại học Đà Nẵng',
          institutionEn:
            'University of Technology and Education – The University of Danang',
          programVi: 'Kỹ sư / Cử nhân Công nghệ thông tin (Khóa K23 · Lớp 23T1)',
          programEn: 'B.Eng. in Information Technology (Cohort K23 · Class 23T1)',
          period: '09/2023 – Hiện tại',
          gpa: '3.57 / 4.0 (Xếp loại Giỏi)',
          highlightsVi: [
            'Đạt Học bổng Khuyến khích Học tập loại Xuất sắc 2 học kỳ liên tiếp.',
            'Điểm Hoạt động Phục vụ Cộng đồng đạt 100/100 (năm học 2024–2025).',
            'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (09–11/2026) đạt 9.5/10.',
          ],
          highlightsEn: [
            'Awarded Excellent Academic Scholarship for 2 consecutive semesters.',
            'Achieved 100/100 Community Service Activity score (2024–2025).',
            'Completed Enterprise Internship at VNPT Quang Ngai (Sep–Nov 2026) with 9.5/10 score.',
          ],
          courses: [
            'Cơ sở dữ liệu phi quan hệ (NoSQL)',
            'Đồ án Phần mềm & Kiến trúc REST API',
            'Phân tích & Thiết kế Hệ thống (BA/UML)',
            'Quản trị Hệ thống, Docker & Cloud Deployment',
            'Học kỳ Doanh nghiệp (VNPT Quảng Ngãi)',
          ],
          sortOrder: 1,
        },
      ],
    });

    // M3: Skills mapped to all 6 Digital Competence Domains (Circular 02/2025/TT-BGDĐT)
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
            'Thiết kế API chuẩn OpenAPI 3.1, RBAC, xử lý nghiệp vụ và kiểm thử tự động trong Recipe Hub và hệ thống e-Portfolio.',
          evidenceNoteEn:
            'Built OpenAPI 3.1 REST services, RBAC guards, and automated tests in Recipe Hub and this e-Portfolio.',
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
            'Đóng gói multi-stage Docker, Docker Compose, GitHub Actions, Nginx/Caddy HTTPS và triển khai Google Cloud Compute Engine (DoctorFinder).',
          evidenceNoteEn:
            'Multi-stage Docker builds, Compose orchestration, GitHub Actions CI/CD, TLS reverse proxy, and GCE production deployment.',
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
            'Thiết kế schema, migration Prisma, aggregation pipeline MongoDB (Recipe Hub) và biên mục/chuẩn hóa dữ liệu số hóa tại VNPT.',
          evidenceNoteEn:
            'Schema modeling, Prisma migrations, MongoDB aggregations (Recipe Hub), and document digitization QA at VNPT.',
          evidenceUrl: 'https://github.com/SyleinIfinity/recipe-hub',
          sortOrder: 3,
        },
        {
          name: 'ReactJS, TypeScript & Vite',
          category: SkillCategory.TECHNICAL,
          digitalDomain: DigitalDomain.DIGITAL_CONTENT,
          proficiency: 78,
          levelLabelVi: 'Khá tốt',
          levelLabelEn: 'Solid',
          evidenceNoteVi:
            'Xây dựng SPA responsive tích hợp API thời gian thực (Recipe Hub, DoctorFinder Web, e-Portfolio).',
          evidenceNoteEn:
            'Built responsive SPAs integrated with live backend APIs across Recipe Hub, DoctorFinder Web, and e-Portfolio.',
          evidenceUrl: 'https://recipe-hub-taupe-one.vercel.app',
          sortOrder: 4,
        },
        {
          name: 'Phân tích Nghiệp vụ (BA) & Đặc tả Hệ thống',
          category: SkillCategory.BA_SOFT,
          digitalDomain: DigitalDomain.DIGITAL_CONTENT,
          proficiency: 85,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Khảo sát hệ sinh thái Chính quyền số VNPT Quảng Ngãi (iGate, iOffice, IOC), viết tài liệu đặc tả, ERD và sơ đồ kiến trúc.',
          evidenceNoteEn:
            'Analyzed VNPT Quang Ngai Digital Government ecosystem (iGate, iOffice, IOC); authored specs, ERDs, and architecture diagrams.',
          evidenceUrl: '#m6-experience',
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
            'Phụ trách toàn bộ Backend REST API và triển khai sản xuất cho DoctorFinder và WebPC E-commerce.',
          evidenceNoteEn:
            'Owned full Backend REST API implementation and production rollout for DoctorFinder and WebPC E-commerce.',
          evidenceUrl: 'https://github.com/SyleinIfinity/Webpc-java',
          sortOrder: 6,
        },
        {
          name: 'Điều phối Nhóm & Git Flow',
          category: SkillCategory.BA_SOFT,
          digitalDomain: DigitalDomain.COMM_COLLAB,
          proficiency: 87,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Đảm nhiệm vai trò Project Team Leader trong nhiều đồ án chuyên ngành; phân công công việc, review code và tích hợp liên nhóm.',
          evidenceNoteEn:
            'Led academic engineering teams across DoctorFinder and WebPC, coordinating tasks, API contracts, and integration.',
          evidenceUrl: 'https://github.com/SyleinIfinity/DAPM-22-DoctorFinderWeb',
          sortOrder: 7,
        },
        {
          name: 'An toàn Thông tin & Chứng thực Mật mã',
          category: SkillCategory.DEVOPS,
          digitalDomain: DigitalDomain.SAFETY,
          proficiency: 82,
          levelLabelVi: 'Khá tốt',
          levelLabelEn: 'Solid',
          evidenceNoteVi:
            'Triển khai băm mật khẩu scrypt, RBAC, chữ ký số Ed25519 + kiểm tra toàn vẹn SHA-256 và tuân thủ bảo mật tài liệu doanh nghiệp tại VNPT.',
          evidenceNoteEn:
            'Implemented scrypt password hashing, RBAC, Ed25519 + SHA-256 tamper verification, and enterprise data confidentiality at VNPT.',
          evidenceUrl: '/verify/UTE-VNPT-2026-01',
          sortOrder: 8,
        },
        {
          name: 'Tiếng Anh Giao tiếp & Kỹ thuật (~90% nghe hiểu)',
          category: SkillCategory.LANGUAGE,
          digitalDomain: DigitalDomain.COMM_COLLAB,
          proficiency: 82,
          levelLabelVi: 'Giao tiếp thực tế (~90%, chưa thi chứng chỉ)',
          levelLabelEn: 'Practical (~90% listening/speaking, uncertified)',
          evidenceNoteVi:
            'Nghe hiểu ~90% khi đối thoại với người nước ngoài, đọc hiểu tài liệu kỹ thuật gốc và xây dựng e-Portfolio song ngữ Việt–Anh.',
          evidenceNoteEn:
            '~90% comprehension in live conversation with foreigners; reads upstream technical docs and maintains this bilingual portfolio.',
          evidenceUrl: '#m1-profile',
          sortOrder: 9,
        },
        {
          name: 'Ứng dụng AI & Tự động hóa OCR / Workflow',
          category: SkillCategory.DEVOPS,
          digitalDomain: DigitalDomain.AI_APPLICATION,
          proficiency: 83,
          levelLabelVi: 'Thành thạo',
          levelLabelEn: 'Proficient',
          evidenceNoteVi:
            'Phát triển ai-story-studio (multi-agent + FFmpeg), ứng dụng OCR số hóa tài liệu tại VNPT và sử dụng AI có kiểm soát, khai báo minh bạch.',
          evidenceNoteEn:
            'Built ai-story-studio (multi-agent + FFmpeg), applied OCR in VNPT document digitization, and practices transparent AI-assisted engineering.',
          evidenceUrl: 'https://github.com/SyleinIfinity/ai-story-studio',
          sortOrder: 10,
        },
      ],
    });

    // M4: Projects (4 real projects; VeloAxis honestly marked IN_PROGRESS)
    await this.prisma.project.createMany({
      data: [
        {
          slug: 'recipe-hub',
          titleVi: 'Recipe Hub – Nền tảng Công thức Nấu ăn Tiếng Việt',
          titleEn: 'Recipe Hub – Vietnamese Culinary Platform',
          period: '2026',
          roleVi: 'Fullstack & DevOps Developer',
          roleEn: 'Fullstack & DevOps Developer',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Người dùng cần nền tảng chia sẻ công thức nấu ăn tiếng Việt có luồng bản nháp/xuất bản, tìm theo nguyên liệu, lập thực đơn tuần và kiểm duyệt cộng đồng trên CSDL phi quan hệ.',
          problemEn:
            'Users needed a Vietnamese recipe platform supporting draft-to-publish editorial workflows, ingredient-based discovery, weekly meal planning, and community moderation on NoSQL.',
          solutionVi:
            'Xây dựng kiến trúc monorepo npm workspaces (React + Vite + Node.js/Express + MongoDB/Mongoose), đặc tả OpenAPI 3.1, tích hợp Cloudinary, lập thực đơn tuần & danh sách đi chợ, kiểm thử tự động Vitest & Playwright E2E.',
          solutionEn:
            'Engineered an npm workspaces monorepo (React + Vite + Node.js/Express + MongoDB/Mongoose) with OpenAPI 3.1 contract, Cloudinary media pipeline, weekly menu & grocery generator, and Vitest + Playwright E2E tests.',
          architectureNotesVi:
            'Backend Express tách lớp theo domain (recipes, auth session, moderation, aggregation dashboard), chạy MongoDB Docker container riêng cho dev và test (cổng 27019/27018), triển khai production lên Render & Vercel.',
          architectureNotesEn:
            'Domain-layered Express backend with session auth, moderation queue, MongoDB aggregation dashboard, isolated Docker Mongo instances for dev/test, and Render + Vercel production deployment.',
          architectureMermaid:
            'flowchart LR\n  Web[React + Vite on Vercel] --> API[Express + OpenAPI 3.1]\n  API --> Mongo[(MongoDB Atlas / Docker)]\n  API --> Cloud[Cloudinary Media]',
          impactVi:
            'Hoàn thiện đầy đủ luồng người dùng & quản trị viên, có bản chạy công khai trên Vercel, bộ test tự động CI và tài liệu kiến trúc/API đầy đủ.',
          impactEn:
            'Shipped end-to-end public web app on Vercel with full moderation dashboard, automated Vitest/Playwright suites, and complete API/architecture documentation.',
          techStack: [
            'Node.js',
            'Express',
            'MongoDB',
            'React',
            'Vite',
            'OpenAPI 3.1',
            'Docker Compose',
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
          slug: 'veloaxis',
          titleVi: 'VeloAxis (Đang khởi tạo)',
          titleEn: 'VeloAxis (In Progress)',
          period: '12/2026 – Hiện tại',
          roleVi: 'Chủ dự án · Fullstack & DevOps',
          roleEn: 'Project Owner · Fullstack & DevOps',
          status: ProjectStatus.IN_PROGRESS,
          problemVi:
            'Dự án cá nhân mới khởi tạo trên GitHub (hiện ở giai đoạn chuẩn bị cấu trúc ban đầu). Thông tin bài toán cụ thể sẽ được cập nhật trực tiếp qua trang Quản trị khi mã nguồn được công bố.',
          problemEn:
            'Active personal repository currently at initial setup stage on GitHub. Detailed problem scope will be published dynamically via the Admin console once implementation lands.',
          solutionVi:
            'Khởi tạo repository công khai tại github.com/SyleinIfinity/VeloAxis để theo dõi tiến độ công khai và quản lý nội dung động từ CSDL e-Portfolio.',
          solutionEn:
            'Initialized public repository at github.com/SyleinIfinity/VeloAxis and connected dynamic tracking from the e-Portfolio database.',
          architectureNotesVi:
            'Ghi chú trung thực: Repo GitHub hiện chỉ có tệp README khởi tạo; không khai báo tính năng hay số liệu chưa hoàn thiện, tuân thủ nghiêm quy định minh bạch của cuộc thi.',
          architectureNotesEn:
            'Honest disclosure: The GitHub repository currently contains only an initial README; no unbuilt capabilities or speculative metrics are claimed.',
          architectureMermaid: null,
          impactVi:
            'Đang trong giai đoạn khởi tạo — cập nhật liên tục thông qua trang Quản trị M4.',
          impactEn:
            'In initial development — maintained live through the M4 Admin console.',
          techStack: ['GitHub'],
          digitalDomains: [DigitalDomain.PROBLEM_SOLVING],
          repoUrl: 'https://github.com/SyleinIfinity/VeloAxis',
          liveUrl: null,
          evidenceUrl: 'https://github.com/SyleinIfinity/VeloAxis',
          featured: true,
          sortOrder: 2,
        },
        {
          slug: 'doctorfinder',
          titleVi: 'DoctorFinder – Hệ thống Tra cứu Thông tin Bác sĩ',
          titleEn: 'DoctorFinder – Doctor Information Search System',
          period: '02/2026 – 05/2026',
          roleVi: 'Project Team Leader · Backend & Cloud Deployment',
          roleEn: 'Project Team Leader · Backend & Cloud Deployment',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Bệnh nhân khó tra cứu nhanh thông tin bác sĩ và lịch khám đồng bộ giữa nền tảng Web và ứng dụng di động Android.',
          problemEn:
            'Patients lacked a unified platform to search doctor profiles and schedules consistently across both Web and Android clients.',
          solutionVi:
            'Điều phối nhóm phát triển đa nền tảng (Backend REST API .NET, Web ReactJS/TypeScript, Android Java); phụ trách toàn bộ thiết kế API, xử lý nghiệp vụ và trực tiếp triển khai lên Google Cloud Compute Engine.',
          solutionEn:
            'Led cross-platform delivery (.NET REST API, ReactJS/TypeScript Web, Android Java); owned API architecture, business logic, and direct deployment on Google Cloud Compute Engine.',
          architectureNotesVi:
            'Một Backend API tập trung phục vụ đồng thời Web Frontend (Vercel) và ứng dụng Android, vận hành máy chủ Linux trên Google Cloud Compute Engine.',
          architectureNotesEn:
            'Centralized REST API serving both the Vercel-hosted Web Frontend and Android client, operated on Google Cloud Compute Engine.',
          architectureMermaid:
            'flowchart LR\n  Web[React Web] --> API[.NET REST API on GCE]\n  Android[Android App] --> API\n  API --> DB[(Relational DB)]',
          impactVi:
            'Đưa hệ thống đa nền tảng lên môi trường cloud thực tế, hoàn thành đúng tiến độ đồ án nhờ phân rã nhiệm vụ và kiểm soát hợp đồng API chặt chẽ.',
          impactEn:
            'Delivered multi-client system into live cloud operation on schedule through clear task coordination and strict API contracts.',
          techStack: [
            '.NET',
            'REST API',
            'ReactJS',
            'TypeScript',
            'Android',
            'Google Cloud Compute Engine',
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
          sortOrder: 3,
        },
        {
          slug: 'webpc-ecommerce',
          titleVi: 'WebPC – Hệ thống Thương mại Điện tử Linh kiện Máy tính',
          titleEn: 'WebPC – Computer Components E-commerce Platform',
          period: '09/2025 – 12/2025',
          roleVi: 'Project Team Leader · Backend Developer',
          roleEn: 'Project Team Leader · Backend Developer',
          status: ProjectStatus.COMPLETED,
          problemVi:
            'Xây dựng hệ thống bán linh kiện máy tính trọn gói từ quản lý danh mục, đơn hàng đến tích hợp API và triển khai chạy thực tế.',
          problemEn:
            'Build an end-to-end computer hardware e-commerce platform covering catalog, order workflows, API integration, and production deployment.',
          solutionVi:
            'Phụ trách toàn bộ Backend (.NET/Java REST API), xử lý business logic, sửa lỗi, kiểm thử và điều phối nhóm Frontend tích hợp; trực tiếp triển khai đồng bộ Backend, Database và Frontend.',
          solutionEn:
            'Owned backend architecture (.NET/Java REST API), business logic, bug fixes, testing, Frontend coordination, and full production deployment of API, database, and UI.',
          architectureNotesVi:
            'Kiến trúc tách biệt Frontend – Backend REST API – Database, chú trọng kiểm soát toàn vẹn giao dịch và quy trình deploy lặp lại được.',
          architectureNotesEn:
            'Decoupled Frontend, Backend REST API, and Database tiers focusing on transaction integrity and repeatable deployment.',
          architectureMermaid: null,
          impactVi:
            'Vận hành ổn định trọn bộ 3 tầng Backend – Database – Frontend trong môi trường thực tế.',
          impactEn:
            'Successfully deployed and operated all three tiers (Backend, Database, Frontend) in production.',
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
          sortOrder: 4,
        },
      ],
    });

    // M5: Achievements with real SHA-256 + Ed25519 signatures (2 VERIFIED + 1 PENDING for live Verifier demo!)
    const vnptInput = {
      verificationCode: 'UTE-VNPT-2026-01',
      titleVi: 'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (Điểm 9.5/10)',
      issuerVi:
        'Viễn thông Quảng Ngãi – Chi nhánh Tập đoàn Bưu chính Viễn thông Việt Nam (VNPT)',
      issueDate: '26/11/2026',
      evidenceFilePath: '/evidence/vnpt-eval-p1.jpg',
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

    const commInput = {
      verificationCode: 'UTE-COMM-2025-01',
      titleVi: 'Điểm Hoạt động Phục vụ Cộng đồng đạt tối đa 100/100 (Năm học 2024–2025)',
      issuerVi: 'Khoa Công nghệ số & Đoàn Trường ĐH Sư phạm Kỹ thuật – ĐH Đà Nẵng',
      issueDate: '2025',
      evidenceFilePath: null,
    };
    const commSha = this.crypto.computeAchievementEvidenceHash(commInput);

    await this.prisma.achievement.createMany({
      data: [
        {
          verificationCode: vnptInput.verificationCode,
          titleVi: vnptInput.titleVi,
          titleEn:
            'Enterprise Internship Completion at VNPT Quang Ngai (Score: 9.5/10)',
          issuerVi: vnptInput.issuerVi,
          issuerEn: 'VNPT Quang Ngai – Vietnam Posts and Telecommunications Group',
          issueDate: vnptInput.issueDate,
          category: AchievementCategory.INTERNSHIP,
          digitalDomain: DigitalDomain.DATA_INFO,
          descriptionVi:
            'Phiếu nhận xét chính thức có dấu đỏ VNPT Quảng Ngãi (Phó Giám đốc Nguyễn Nho Túy ký ngày 26/11/2026, GVHD ThS. Đỗ Phú Huy): đánh giá 9.5/10 về tính chuyên cần, trách nhiệm, nắm bắt nhanh quy trình, rà soát sai sót dữ liệu và hoàn thành tốt nhiệm vụ xử lý/biên mục/số hóa tài liệu cùng đề tài Chính quyền số.',
          descriptionEn:
            'Official red-stamped enterprise evaluation signed by Deputy Director Nguyen Nho Tuy (26/11/2026, advisor MSc. Do Phu Huy): 9.5/10 rating for punctuality, ownership, fast requirement comprehension, data QA, and delivery on document digitization & Digital Government research.',
          officialUrl: 'https://vnpt.com.vn',
          evidenceFilePath: '/evidence/vnpt-eval-p1.jpg',
          evidenceGallery: [
            '/evidence/vnpt-eval-p1.jpg',
            '/evidence/vnpt-eval-p2.jpg',
          ],
          evidenceSha256: vnptSha,
          verificationStatus: VerificationStatus.VERIFIED,
          verifiedById: verifierUser.id,
          verifiedAt: new Date('2026-12-28T09:00:00.000Z'),
          signatureEd25519: vnptSig,
          verifierNote:
            'Đã đối chiếu ảnh scan Phiếu nhận xét có con dấu đỏ VNPT Quảng Ngãi (2 trang, 9.5/10) và khớp mã băm SHA-256.',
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
            'Duy trì kết quả học tập xuất sắc ngành Công nghệ thông tin (GPA tích lũy 3.57/4.0 – xếp loại Giỏi), đạt học bổng khuyến khích học tập loại Xuất sắc 2 học kỳ liên tiếp.',
          descriptionEn:
            'Maintained 3.57/4.0 cumulative GPA in Information Technology and earned Excellent Academic Scholarships across two consecutive semesters.',
          officialUrl: 'https://ute.udn.vn',
          evidenceFilePath: null,
          evidenceGallery: [],
          evidenceSha256: scholarSha,
          verificationStatus: VerificationStatus.VERIFIED,
          verifiedById: verifierUser.id,
          verifiedAt: new Date('2026-12-28T09:15:00.000Z'),
          signatureEd25519: scholarSig,
          verifierNote:
            'Đã đối chiếu bảng điểm & hồ sơ học tập sinh viên lớp 23T1 (GPA 3.57/4.0).',
          sortOrder: 2,
        },
        {
          verificationCode: commInput.verificationCode,
          titleVi: commInput.titleVi,
          titleEn: '100/100 Community Service Activity Score (2024–2025)',
          issuerVi: commInput.issuerVi,
          issuerEn:
            'Faculty of Digital Technology & Youth Union, UTE – University of Danang',
          issueDate: commInput.issueDate,
          category: AchievementCategory.COMMUNITY,
          digitalDomain: DigitalDomain.COMM_COLLAB,
          descriptionVi:
            'Tham gia trọn vẹn 10 hoạt động cộng đồng & Đoàn–Hội đạt điểm tối đa 100/100: Chủ nhật Xanh (2024, 2025), Ngày hội Tân sinh viên 2024, CLB Tiếng Anh UEC, Tuyên truyền chủ quyền biển đảo Việt Nam, Talkshow SEIZE THE DAY. (Mục này để sẵn trạng thái CHỜ DUYỆT để BGK thử nghiệm luồng ký chứng thực Verifier).',
          descriptionEn:
            'Completed 10 university and faculty community programs achieving 100/100 points (Green Sunday 2024 & 2025, Freshman Festival, UEC English Club, Sea & Islands Sovereignty campaign, SEIZE THE DAY Talkshow). Seeded as PENDING so judges can test the live Verifier signing flow.',
          officialUrl: 'https://ute.udn.vn',
          evidenceFilePath: null,
          evidenceGallery: [],
          evidenceSha256: commSha,
          verificationStatus: VerificationStatus.PENDING,
          verifiedById: null,
          verifiedAt: null,
          signatureEd25519: null,
          verifierNote: null,
          sortOrder: 3,
        },
      ],
    });

    // M6: Activities & Experience grouped by year
    await this.prisma.experience.createMany({
      data: [
        {
          titleVi: 'Thực tập sinh Học kỳ Doanh nghiệp (Chuyển đổi số & Xử lý dữ liệu)',
          titleEn: 'Enterprise Intern – Digital Government & Document Digitization',
          organizationVi: 'VNPT Quảng Ngãi (41 Tôn Đức Thắng, Quảng Ngãi)',
          organizationEn: 'VNPT Quang Ngai (Vietnam Posts & Telecom Group)',
          type: ExperienceType.INTERNSHIP,
          period: '28/09/2026 – 27/11/2026',
          year: 2026,
          summaryVi:
            'Thực hiện nghiên cứu hệ sinh thái phần mềm Chính quyền số tỉnh Quảng Ngãi do VNPT triển khai và trực tiếp tham gia số hóa, biên mục, kiểm soát chất lượng dữ liệu doanh nghiệp (đạt 9.5/10).',
          summaryEn:
            'Researched VNPT-deployed Digital Government software ecosystem for Quang Ngai province and executed large-scale PDF/OCR document digitization and QA (evaluated 9.5/10).',
          highlightsVi: [
            'Khảo sát & phân tích kiến trúc các hệ thống VNPT Portal, VNPT-iGate, C-QUANGNGAI, VNPT-iOffice, VNPT-eCabinet, VNPT Meeting và Trung tâm điều hành thông minh IOC.',
            'Xử lý, tách, phân loại hàng loạt tệp PDF; chuyển đổi dữ liệu bằng OCR kết hợp rà soát lỗi trước bàn giao và viết script tự động hóa thao tác (AutoHotkey/PDF tools).',
            'Tuân thủ nghiêm ngặt quy trình bảo mật thông tin doanh nghiệp và phối hợp báo cáo nhóm.',
          ],
          highlightsEn: [
            'Analyzed architecture and workflows of VNPT Portal, VNPT-iGate, C-QUANGNGAI, VNPT-iOffice, VNPT-eCabinet, VNPT Meeting, and IOC.',
            'Processed, split, and classified high-volume PDFs using OCR pipelines, strict pre-handover QA, and workflow automation scripts.',
            'Upheld enterprise data confidentiality standards and delivered team research reporting.',
          ],
          evidenceUrl: '/verify/UTE-VNPT-2026-01',
          sortOrder: 1,
        },
        {
          titleVi: 'Project Team Leader – Các Đồ án Phần mềm Chuyên ngành',
          titleEn: 'Project Team Leader – University Software Engineering Projects',
          organizationVi: 'Khoa Công nghệ số – Trường ĐH Sư phạm Kỹ thuật (ĐH Đà Nẵng)',
          organizationEn:
            'Faculty of Digital Technology – UTE (University of Danang)',
          type: ExperienceType.LEADERSHIP,
          period: '09/2025 – 05/2026',
          year: 2025,
          summaryVi:
            'Dẫn dắt nhóm phát triển DoctorFinder và WebPC E-commerce; phân tích nghiệp vụ, thiết kế hợp đồng API, phát triển Backend và trực tiếp triển khai sản xuất lên Google Cloud Compute Engine.',
          summaryEn:
            'Led engineering squads for DoctorFinder and WebPC E-commerce; owned requirements breakdown, REST API design, backend implementation, and Google Cloud production rollout.',
          highlightsVi: [
            'Phân rã công việc theo sprint ngắn, đồng bộ tiến độ giữa team Backend, Web Frontend và Android.',
            'Trực tiếp cấu hình máy chủ, cơ sở dữ liệu và đưa sản phẩm ra môi trường truy cập thực tế.',
          ],
          highlightsEn: [
            'Broke down deliverables across Backend, Web Frontend, and Android streams with clean API contracts.',
            'Configured servers, databases, and cloud infrastructure for live public access.',
          ],
          evidenceUrl: 'https://github.com/SyleinIfinity',
          sortOrder: 2,
        },
        {
          titleVi: 'Hoạt động Đoàn – Hội, CLB Tiếng Anh UEC & Tình nguyện Cộng đồng',
          titleEn: 'Youth Union, UEC English Club & Community Volunteering',
          organizationVi: 'Trường ĐH Sư phạm Kỹ thuật – Đại học Đà Nẵng',
          organizationEn:
            'University of Technology and Education – The University of Danang',
          type: ExperienceType.VOLUNTEER,
          period: '2024 – 2025',
          year: 2024,
          summaryVi:
            'Tích cực tham gia các chương trình cộng đồng, học thuật và văn hóa của Khoa Công nghệ số & Đoàn Trường, đạt tối đa 100/100 điểm hoạt động phục vụ cộng đồng năm học 2024–2025.',
          summaryEn:
            'Active contributor across Faculty of Digital Technology, Youth Union, and UEC English Club programs, earning the maximum 100/100 Community Service Activity score (2024–2025).',
          highlightsVi: [
            'Tham gia Ra quân Ngày Chủ nhật Xanh (2024 & 2025) và công tác Đón Tân sinh viên Khoa Công nghệ số.',
            'Tham gia chuỗi chương trình "A Teacher\'s Journey to Victory" của CLB Tiếng Anh UEC (Ngày 1 & Ngày 2).',
            'Tham gia Tuyên truyền chủ quyền biển đảo Việt Nam, Ngày hội Tân sinh viên 2024 và Talkshow SEIZE THE DAY.',
          ],
          highlightsEn: [
            'Joined Green Sunday environmental campaigns (2024 & 2025) and Freshman Orientation welcoming.',
            'Participated in UEC English Club "A Teacher\'s Journey to Victory" (Day 1 & Day 2).',
            'Contributed to Sea & Islands Sovereignty awareness, Freshman Festival 2024, and SEIZE THE DAY Talkshow.',
          ],
          evidenceUrl: '/verify/UTE-COMM-2025-01',
          sortOrder: 3,
        },
      ],
    });

    // M7: Blog / Development Journal
    await this.prisma.blogPost.createMany({
      data: [
        {
          slug: 'devops-tu-do-an-den-production',
          titleVi:
            'Từ đồ án sinh viên đến vận hành thực tế: Docker, HTTPS và tư duy tái lập 1 lệnh',
          titleEn:
            'From University Project to Production: Docker, HTTPS, and One-Command Reproducibility',
          excerptVi:
            'Vì sao một sản phẩm chạy tốt trên máy cá nhân vẫn có thể thất bại khi chấm thi hoặc bàn giao — và cách chuẩn hóa Docker Compose, migration/seed và kiểm chứng sức khỏe hệ thống.',
          excerptEn:
            'Why "works on my machine" breaks during real demos — and how multi-stage Docker builds, automated migrations, and live health telemetry solve it.',
          contentVi:
            'Trong các đồ án như DoctorFinder và Recipe Hub, khoảng cách lớn nhất giữa code chạy local và sản phẩm dùng thật nằm ở khả năng tái lập môi trường. Việc đóng gói multi-stage Dockerfile, tách biến môi trường khỏi mã nguồn (.env.example), tự động hóa Prisma migration + seed idempotent và expose endpoint /api/health giúp bất kỳ giám khảo hay đồng đội nào cũng có thể dựng lại toàn bộ hệ thống trong vài chục giây mà không phụ thuộc cấu hình máy cá nhân.',
          contentEn:
            'Across projects like DoctorFinder and Recipe Hub, the widest gap between a classroom prototype and real software is environment reproducibility. Combining multi-stage Dockerfiles, strict secret separation (.env.example), automated Prisma migrations with idempotent seeding, and a live /api/health telemetry endpoint guarantees that any reviewer or teammate can spin up the full stack in seconds.',
          tags: ['DevOps', 'Docker', 'NestJS', 'Production'],
          published: true,
          publishedAt: new Date('2026-12-27T08:00:00.000Z'),
        },
        {
          slug: 'goc-nhin-ba-chinh-quyen-so-vnpt-quang-ngai',
          titleVi:
            'Góc nhìn BA từ kỳ thực tập VNPT Quảng Ngãi: Bài toán liên thông dữ liệu trong Chính quyền số',
          titleEn:
            'A BA Perspective from VNPT Quang Ngai: Data Interoperability in Digital Government',
          excerptVi:
            'Ghi chép kỹ thuật về cách các phân hệ VNPT-iGate, VNPT-iOffice, C-QUANGNGAI và IOC phối hợp phục vụ người dân, cùng bài học thực tế về chuẩn hóa chất lượng dữ liệu đầu vào.',
          excerptEn:
            'Field notes on how VNPT-iGate, VNPT-iOffice, C-QUANGNGAI, and IOC interoperate — and why input data quality determines downstream analytics reliability.',
          contentVi:
            'Khi trực tiếp tham gia số hóa, OCR và kiểm soát chất lượng tài liệu tại VNPT Quảng Ngãi song song với khảo sát hệ sinh thái Chính quyền số, bài học lớn nhất dưới góc độ Phân tích nghiệp vụ (BA) là: hạ tầng phần mềm dù hiện đại đến đâu vẫn phụ thuộc trực tiếp vào độ sạch và chuẩn hóa của dữ liệu đầu vào. Thiết kế quy trình rà soát sai sót hai bước và kiểm tra toàn vẹn tệp trước khi bàn giao là cảm hứng trực tiếp để mình xây dựng cơ chế kiểm chứng SHA-256 + Ed25519 ngay trong e-Portfolio này.',
          contentEn:
            'Working hands-on with PDF/OCR digitization and QA at VNPT Quang Ngai while mapping the province\'s Digital Government ecosystem reinforced a core Business Analysis principle: modern platforms are only as trustworthy as their input data integrity. That two-stage QA discipline directly inspired the SHA-256 tamper check and Ed25519 credential signing workflow built into this e-Portfolio.',
          tags: ['Business Analysis', 'VNPT', 'Digital Government', 'Data QA'],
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
        summary: 'Khởi tạo / khôi phục bộ dữ liệu thực tế chuẩn cuộc thi (M1–M7 & chữ ký Ed25519).',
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
