import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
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
  getHealth() {
    return this.portfolioService.getHealth();
  }
}
