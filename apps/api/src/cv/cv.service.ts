import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import PDFDocument = require('pdfkit');
import * as QRCode from 'qrcode';
import { PortfolioService } from '../portfolio/portfolio.service';

@Injectable()
export class CvService {
  constructor(private readonly portfolioService: PortfolioService) {}

  private resolveFont(fileName: string): string | null {
    const candidates = [
      path.resolve(process.cwd(), 'assets/fonts', fileName),
      path.resolve(process.cwd(), 'apps/api/assets/fonts', fileName),
      path.resolve(__dirname, '../../assets/fonts', fileName),
      path.resolve(__dirname, '../../../assets/fonts', fileName),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
    return null;
  }

  async generatePdf(lang: 'vi' | 'en' = 'vi'): Promise<Buffer> {
    const data = await this.portfolioService.getPublicPortfolio();
    const profile = data.profile;
    const isEn = lang === 'en';

    const domain =
      profile?.domain || process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn';
    const domainUrl = `https://${domain}`;
    const qrBuffer = await QRCode.toBuffer(domainUrl, {
      margin: 1,
      width: 124,
      color: { dark: '#18181B', light: '#FFFFFF' },
    });

    const regularFont = this.resolveFont('NotoSans-Regular.ttf');
    const boldFont = this.resolveFont('NotoSans-Bold.ttf');

    return new Promise<Buffer>((resolve, reject) => {
      const MARGIN = 38;
      const PAGE_RIGHT = 557; // A4 width 595.28 - 38
      const CONTENT_WIDTH = 519; // PAGE_RIGHT - MARGIN
      const HEADER_LEFT_WIDTH = 428;

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 36, bottom: 38, left: MARGIN, right: MARGIN },
        info: {
          Title: `${profile?.fullName || 'Phan Van Khanh'} - Resume`,
          Author: profile?.fullName || 'Phan Van Khanh',
          Subject: 'Fullstack & DevOps Engineer Resume',
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      if (regularFont) {
        doc.registerFont('Body', regularFont);
      }
      if (boldFont) {
        doc.registerFont('Bold', boldFont);
      }
      const fBody = regularFont ? 'Body' : 'Helvetica';
      const fBold = boldFont ? 'Bold' : 'Helvetica-Bold';

      const resetX = () => {
        doc.x = MARGIN;
      };

      const ensureSpace = (minHeight = 56) => {
        const limitY = doc.page.height - doc.page.margins.bottom - 16;
        if (doc.y + minHeight > limitY) {
          doc.addPage();
          doc.x = MARGIN;
          doc.y = 36;
        }
      };

      const writeText = (
        text: string,
        options: PDFKit.Mixins.TextOptions = {},
        indent = 0,
      ) => {
        const x = MARGIN + indent;
        const width = options.width ?? CONTENT_WIDTH - indent;
        doc.text(text, x, doc.y, { ...options, width });
        doc.x = MARGIN;
      };

      const sectionTitle = (title: string) => {
        ensureSpace(60);
        doc.y += 9;
        resetX();
        doc.font(fBold).fontSize(9.5).fillColor('#18181B');
        doc.text(title.toUpperCase(), MARGIN, doc.y, {
          width: CONTENT_WIDTH,
          characterSpacing: 0.6,
        });
        const lineY = doc.y + 2;
        doc
          .moveTo(MARGIN, lineY)
          .lineTo(PAGE_RIGHT, lineY)
          .strokeColor('#D4D4D8')
          .lineWidth(0.7)
          .stroke();
        doc.y = lineY + 6;
        resetX();
      };

      // --- Header Left (flows strictly inside HEADER_LEFT_WIDTH) ---
      const githubUrl = profile?.githubUrl || '';
      const githubDisplay = githubUrl.replace(/^https?:\/\//, '');
      const linkedinDisplay = profile?.linkedinUrl
        ? profile.linkedinUrl.replace(/^https?:\/\//, '')
        : '';

      const contactParts = [
        domain,
        profile?.email || '',
        githubDisplay,
        linkedinDisplay,
      ].filter(Boolean);

      doc.x = MARGIN;
      doc.y = 34;

      doc.font(fBold).fontSize(19).fillColor('#18181B');
      doc.text(profile?.fullName || 'Phan Văn Khánh', MARGIN, doc.y, {
        width: HEADER_LEFT_WIDTH,
      });

      doc.y += 1;
      doc.font(fBody).fontSize(10.5).fillColor('#52525B');
      doc.text(
        isEn
          ? profile?.roleTitleEn || 'Fullstack & DevOps Engineer'
          : profile?.roleTitleVi || 'Kỹ sư Fullstack & DevOps',
        MARGIN,
        doc.y,
        { width: HEADER_LEFT_WIDTH },
      );

      doc.y += 3;
      doc.font(fBody).fontSize(8.2).fillColor('#3F3F46');
      doc.text(contactParts.join('  ·  '), MARGIN, doc.y, {
        width: HEADER_LEFT_WIDTH,
        lineGap: 1.5,
      });

      doc.y += 2;
      doc.font(fBody).fontSize(8.2).fillColor('#71717A');
      const locationStr = isEn
        ? profile?.locationEn || 'Da Nang, Vietnam'
        : profile?.locationVi || 'Đà Nẵng, Việt Nam';
      const gpaStr = profile?.gpa ? `  ·  GPA ${profile.gpa}` : '';
      doc.text(`${locationStr}${gpaStr}`, MARGIN, doc.y, {
        width: HEADER_LEFT_WIDTH,
      });

      const headerLeftBottom = doc.y;

      // --- Header Right: QR Code ---
      doc.image(qrBuffer, 492, 34, { width: 62, height: 62 });
      doc.font(fBody).fontSize(6.5).fillColor('#71717A');
      doc.text(domain, 480, 99, {
        width: 82,
        align: 'center',
      });

      // --- Header Divider & explicit cursor reset ---
      const dividerY = Math.max(headerLeftBottom + 8, 114);
      doc
        .moveTo(MARGIN, dividerY)
        .lineTo(PAGE_RIGHT, dividerY)
        .strokeColor('#18181B')
        .lineWidth(0.9)
        .stroke();

      doc.x = MARGIN;
      doc.y = dividerY + 4;

      // 1. Summary
      sectionTitle(isEn ? 'Summary' : 'Tóm tắt');
      doc.font(fBody).fontSize(8.5).fillColor('#27272A');
      const bio = isEn ? profile?.bioEn || '' : profile?.bioVi || '';
      const goal = isEn
        ? profile?.careerGoalEn || ''
        : profile?.careerGoalVi || '';
      writeText([bio, goal].filter(Boolean).join(' '), { lineGap: 1.6 });

      // 2. Experience
      if (data.experiences.length > 0) {
        sectionTitle(isEn ? 'Experience' : 'Kinh nghiệm & Hoạt động');
        for (const exp of data.experiences) {
          ensureSpace(44);
          doc.font(fBold).fontSize(8.8).fillColor('#18181B');
          writeText(
            `${isEn ? exp.titleEn : exp.titleVi}  —  ${isEn ? exp.organizationEn : exp.organizationVi}`,
          );
          doc.font(fBody).fontSize(7.8).fillColor('#71717A');
          writeText(exp.period);
          doc.y += 1.5;
          doc.font(fBody).fontSize(8.3).fillColor('#27272A');
          writeText(isEn ? exp.summaryEn : exp.summaryVi, { lineGap: 1.3 });
          const highlights = isEn
            ? exp.highlightsEn || []
            : exp.highlightsVi || [];
          for (const h of highlights.slice(0, 2)) {
            doc.font(fBody).fontSize(8.1).fillColor('#3F3F46');
            writeText(`• ${h}`, { lineGap: 1.1 }, 8);
          }
          doc.y += 4;
        }
      }

      // 3. Featured Projects (COMPLETED first, top 4)
      if (data.projects.length > 0) {
        sectionTitle(isEn ? 'Selected Projects' : 'Dự án tiêu biểu');
        const sortedProjects = [...data.projects]
          .sort((a, b) => {
            if (a.status !== b.status) {
              return a.status === 'COMPLETED' ? -1 : 1;
            }
            return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
          })
          .slice(0, 4);

        for (const proj of sortedProjects) {
          ensureSpace(42);
          doc.font(fBold).fontSize(8.8).fillColor('#18181B');
          writeText(`${isEn ? proj.titleEn : proj.titleVi}  (${proj.period})`);

          const metaParts = [
            isEn ? proj.roleEn : proj.roleVi,
            proj.techStack.join(', '),
          ].filter(Boolean);
          doc.font(fBody).fontSize(7.8).fillColor('#71717A');
          writeText(metaParts.join('  ·  '), { lineGap: 1.1 });

          const desc = [
            isEn ? proj.solutionEn : proj.solutionVi,
            isEn ? proj.impactEn : proj.impactVi,
          ]
            .filter(Boolean)
            .join(' ');
          if (desc) {
            doc.y += 1;
            doc.font(fBody).fontSize(8.2).fillColor('#27272A');
            writeText(desc, { lineGap: 1.25 });
          }

          const links = [proj.liveUrl, proj.repoUrl]
            .filter(Boolean)
            .map((u) => (u as string).replace(/^https?:\/\//, ''));
          if (links.length > 0) {
            doc.font(fBody).fontSize(7.6).fillColor('#2563EB');
            writeText(links.join('  ·  '));
          }
          doc.y += 4;
        }
      }

      // 4. Skills grouped by category (no percentage scores!)
      if (data.skills.length > 0) {
        ensureSpace(130);
        sectionTitle(isEn ? 'Technical Skills' : 'Kỹ năng chuyên môn');
        const categoryOrder = [
          {
            key: 'TECHNICAL',
            label: isEn ? 'Backend & Frontend' : 'Phát triển phần mềm',
          },
          {
            key: 'DEVOPS',
            label: isEn ? 'DevOps & Infrastructure' : 'DevOps & Hạ tầng',
          },
          {
            key: 'BA_SOFT',
            label: isEn ? 'Architecture, BA & Team' : 'Phân tích & Làm việc nhóm',
          },
          {
            key: 'LANGUAGE',
            label: isEn ? 'Languages' : 'Ngoại ngữ',
          },
        ];

        for (const cat of categoryOrder) {
          const items = data.skills.filter((s) => s.category === cat.key);
          if (items.length === 0) continue;
          ensureSpace(24);
          doc.font(fBold).fontSize(8.2).fillColor('#18181B');
          writeText(`${cat.label}: `);
          doc.y -= 1;
          doc.font(fBody).fontSize(8.1).fillColor('#27272A');
          writeText(
            items.map((s) => s.name).join('  ·  '),
            { lineGap: 1.2 },
            8,
          );
          doc.y += 2;
        }

        const engNote = isEn
          ? profile?.englishNoteEn
          : profile?.englishNoteVi;
        if (engNote) {
          doc.font(fBody).fontSize(7.8).fillColor('#52525B');
          writeText(engNote, { lineGap: 1.1 });
        }
      }

      // 5. Education & Credentials
      ensureSpace(120);
      sectionTitle(
        isEn ? 'Education & Credentials' : 'Học vấn & Chứng chỉ',
      );
      for (const edu of data.education) {
        ensureSpace(34);
        doc.font(fBold).fontSize(8.7).fillColor('#18181B');
        writeText(
          `${isEn ? edu.institutionEn : edu.institutionVi}  (${edu.period})`,
        );
        doc.font(fBody).fontSize(8.2).fillColor('#3F3F46');
        writeText(
          `${isEn ? edu.programEn : edu.programVi}${edu.gpa ? ` — GPA: ${edu.gpa}` : ''}`,
        );
        const list = isEn ? edu.highlightsEn || [] : edu.highlightsVi || [];
        for (const h of list.slice(0, 2)) {
          doc.font(fBody).fontSize(8).fillColor('#52525B');
          writeText(`• ${h}`, { lineGap: 1.1 }, 8);
        }
        doc.y += 3;
      }

      for (const ach of data.achievements) {
        ensureSpace(26);
        doc.font(fBold).fontSize(8.2).fillColor('#18181B');
        writeText(`${isEn ? ach.titleEn : ach.titleVi}  (${ach.issueDate})`);
        doc.font(fBody).fontSize(7.6).fillColor('#52525B');
        writeText(
          `${isEn ? ach.issuerEn : ach.issuerVi}  ·  ${domainUrl}/verify/${ach.verificationCode}`,
        );
        doc.y += 2;
      }

      // Subtle footer pinned inside page without triggering PDFKit auto-page-break
      const savedBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      const footerY = doc.page.height - 26;
      doc.font(fBody).fontSize(7.2).fillColor('#A1A1AA');
      doc.text(
        [domainUrl, profile?.email || ''].filter(Boolean).join('  ·  '),
        MARGIN,
        footerY,
        { width: CONTENT_WIDTH, align: 'center', lineBreak: false },
      );
      doc.page.margins.bottom = savedBottom;

      doc.end();
    });
  }
}
