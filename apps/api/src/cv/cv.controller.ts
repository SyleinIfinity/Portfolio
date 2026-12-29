import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CvService } from './cv.service';

@ApiTags('Dynamic CV PDF (M1)')
@Controller('cv')
export class CvController {
  constructor(private readonly cvService: CvService) {}

  @Get('pdf')
  async downloadPdf(
    @Query('lang') lang: string | undefined,
    @Res() res: Response,
  ) {
    const normalizedLang = lang === 'en' ? 'en' : 'vi';
    const pdfBuffer = await this.cvService.generatePdf(normalizedLang);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="PhanVanKhanh_ePortfolio_CV_${normalizedLang.toUpperCase()}.pdf"`,
    );
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  }
}
