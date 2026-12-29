import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import PDFDocument from 'pdfkit';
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

    const domainUrl = `https://${profile?.domain || process.env.PORTFOLIO_DOMAIN || 'phanvankhanh.id.vn'}`;
    const qrBuffer = await QRCode.toBuffer(domainUrl, {
      margin: 1,
      width: 120,
      color: { dark: '#16181A', light: '#FFFFFF' },
    });

    const regularFont = this.resolveFont('NotoSans-Regular.ttf');
    const boldFont = this.resolveFont('NotoSans-Bold.ttf');

    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 44,
        info: {
          Title: `${profile?.fullName || 'Phan Van Khanh'} - Verified e-Portfolio CV`,
          Author: profile?.fullName || 'Phan Van Khanh',
          Subject: 'UTE - VNNIC 2026 Verified e-Portfolio CV (PII-Safe)',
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

      // Header band
      doc.font(fBold).fontSize(22).fillColor('#16181A');
      doc.text(profile?.fullName || 'Phan Văn Khánh', 44, 44, { width: 410 });

      doc.font(fBody).fontSize(11).fillColor('#3F444A');
      doc.text(
        isEn
          ? `${profile?.roleTitleEn || 'Fullstack & DevOps Engineer'}  ·  ${profile?.cohort || 'K23'}`
          : `${profile?.roleTitleVi || 'Kỹ sư Fullstack & DevOps'}  ·  ${profile?.cohort || 'K23'}`,
        44,
        74,
        { width: 410 },
      );

      doc.fontSize(9.5).fillColor('#525860');
      doc.text(
        `${domainUrl}  |  ${profile?.email || ''}  |  ${profile?.githubUrl || ''}`,
        44,
        92,
        { width: 410 },
      );
      doc.text(
        isEn
          ? `${profile?.locationEn || 'Da Nang, Vietnam'}  |  GPA: ${profile?.gpa || '3.57/4.0'}  |  Ed25519 Key: ${data.meta.publicKeyFingerprint}`
          : `${profile?.locationVi || 'Đà Nẵng, Việt Nam'}  |  GPA: ${profile?.gpa || '3.57/4.0'}  |  Khóa Ed25519: ${data.meta.publicKeyFingerprint}`,
        44,
        107,
        { width: 410 },
      );

      // QR Code at top right
      doc.image(qrBuffer, 476, 42, { width: 74, height: 74 });
      doc.font(fBody).fontSize(7).fillColor('#525860');
      doc.text(isEn ? 'SCAN TO VERIFY' : 'QUÉT ĐỂ XÁC THỰC', 468, 118, {
        width: 90,
        align: 'center',
      });

      // Rule
      doc.moveTo(44, 134).lineTo(551, 134).strokeColor('#C9C7C4').lineWidth(1).stroke();

      const ensureSpace = (minHeight = 85) => {
        const limitY = doc.page.height - doc.page.margins.bottom;
        if (doc.y + minHeight > limitY) {
          doc.addPage();
        }
      };

      const sectionTitle = (title: string) => {
        ensureSpace(90);
        doc.moveDown(0.7);
        doc.font(fBold).fontSize(10.5).fillColor('#16181A').text(title.toUpperCase());
        const y = doc.y + 2;
        doc.moveTo(44, y).lineTo(551, y).strokeColor('#C9C7C4').lineWidth(0.6).stroke();
        doc.moveDown(0.4);
      };

      // M1 Summary
      doc.y = 142;
      sectionTitle(isEn ? 'M1 · Profile & Career Objective' : 'M1 · Giới thiệu & Mục tiêu nghề nghiệp');
      doc.font(fBody).fontSize(9.5).fillColor('#26292E');
      doc.text(isEn ? profile?.bioEn || '' : profile?.bioVi || '', { lineGap: 2 });
      doc.moveDown(0.25);
      doc.text(isEn ? profile?.careerGoalEn || '' : profile?.careerGoalVi || '', { lineGap: 2 });

      // M2 Education
      sectionTitle(isEn ? 'M2 · Education' : 'M2 · Học vấn');
      for (const edu of data.education) {
        doc.font(fBold).fontSize(9.5).fillColor('#16181A');
        doc.text(`${isEn ? edu.institutionEn : edu.institutionVi}  (${edu.period})`);
        doc.font(fBody).fontSize(9).fillColor('#3F444A');
        doc.text(
          `${isEn ? edu.programEn : edu.programVi}${edu.gpa ? ` — GPA: ${edu.gpa}` : ''}`,
        );
        const list = isEn ? edu.highlightsEn : edu.highlightsVi;
        for (const h of list.slice(0, 3)) {
          doc.text(`• ${h}`, { indent: 10 });
        }
      }

      // M3 Digital Competence & Skills
      sectionTitle(
        isEn
          ? 'M3 · Skills & 6 Digital Competence Domains (Circular 02/2025)'
          : 'M3 · Kỹ năng & 6 Miền Năng lực số (TT 02/2025/TT-BGDĐT)',
      );
      if (data.digitalCompetenceRadar?.length) {
        const radarSummary = data.digitalCompetenceRadar
          .map(
            (d) =>
              `${d.code} ${isEn ? d.shortEn : d.shortVi}: ${d.score}%`,
          )
          .join('  |  ');
        doc
          .font(fBold)
          .fontSize(8.5)
          .fillColor('#16181A')
          .text(radarSummary, { lineGap: 2 });
        doc.moveDown(0.25);
      }
      const skillSummary = data.skills
        .map((s) => `${s.name} (${s.proficiency}%)`)
        .join('  ·  ');
      doc.font(fBody).fontSize(9).fillColor('#26292E').text(skillSummary, { lineGap: 2 });
      doc.moveDown(0.2);
      doc.fontSize(8.5).fillColor('#525860').text(
        isEn
          ? `English: ${profile?.englishNoteEn || ''}`
          : `Ngoại ngữ: ${profile?.englishNoteVi || ''}`,
      );

      // M4 Projects
      sectionTitle(isEn ? 'M4 · Featured Engineering Projects' : 'M4 · Dự án & Sản phẩm tiêu biểu');
      for (const proj of data.projects.slice(0, 4)) {
        ensureSpace(64);
        doc.font(fBold).fontSize(9.5).fillColor('#16181A');
        doc.text(`${isEn ? proj.titleEn : proj.titleVi}  [${proj.period}]`);
        doc.font(fBody).fontSize(8.5).fillColor('#525860');
        doc.text(
          `${isEn ? proj.roleEn : proj.roleVi}  |  ${proj.techStack.join(', ')}${proj.repoUrl ? `  |  ${proj.repoUrl}` : ''}`,
        );
        doc.fontSize(9).fillColor('#26292E');
        doc.text(isEn ? proj.solutionEn : proj.solutionVi, { lineGap: 1.5 });
        doc.moveDown(0.3);
      }

      // M5 Achievements & Verification Codes
      sectionTitle(
        isEn
          ? 'M5 · Cryptographically Verifiable Achievements'
          : 'M5 · Thành tích & Minh chứng có thể xác thực',
      );
      for (const ach of data.achievements) {
        ensureSpace(44);
        doc.font(fBold).fontSize(9).fillColor('#16181A');
        doc.text(
          `${isEn ? ach.titleEn : ach.titleVi}  [${ach.verificationStatus} · ${ach.verificationCode}]`,
        );
        doc.font(fBody).fontSize(8.5).fillColor('#525860');
        doc.text(
          `${isEn ? ach.issuerEn : ach.issuerVi} (${ach.issueDate}) · Verify: ${domainUrl}/verify/${ach.verificationCode}`,
        );
        doc.moveDown(0.2);
      }

      // M6 Experience
      sectionTitle(isEn ? 'M6 · Experience & Activities' : 'M6 · Hoạt động & Kinh nghiệm');
      for (const exp of data.experiences) {
        ensureSpace(48);
        doc.font(fBold).fontSize(9).fillColor('#16181A');
        doc.text(`${isEn ? exp.titleEn : exp.titleVi} — ${isEn ? exp.organizationEn : exp.organizationVi} (${exp.period})`);
        doc.font(fBody).fontSize(8.5).fillColor('#26292E');
        doc.text(isEn ? exp.summaryEn : exp.summaryVi, { lineGap: 1.5 });
        doc.moveDown(0.2);
      }

      // Footer notice
      doc.moveDown(0.4);
      doc.font(fBody).fontSize(7.5).fillColor('#6E747C').text(
        isEn
          ? `Dynamically generated from PostgreSQL at ${new Date().toISOString()} · PII-safe CV (no national ID, street address, or DOB) · Verify online at ${domainUrl}`
          : `CV được sinh tự động từ CSDL lúc ${new Date().toISOString()} · Ẩn thông tin cá nhân nhạy cảm (K13) · Xác thực trực tuyến tại ${domainUrl}`,
        { align: 'center' },
      );

      doc.end();
    });
  }
}
