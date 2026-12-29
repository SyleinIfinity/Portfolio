import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { PortfolioService } from './portfolio.service';

@ApiTags('Public Portfolio')
@Controller()
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get('portfolio')
  getPortfolio() {
    return this.portfolioService.getPublicPortfolio();
  }

  @Get('health')
  async getHealth(@Res({ passthrough: true }) res: Response) {
    const payload = await this.portfolioService.getHealth();
    if (payload.db !== 'connected') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return payload;
  }
}
