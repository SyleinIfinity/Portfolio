// Run after building apps/api against an empty, migrated local demo database.
const { writeFileSync, mkdirSync } = require('node:fs');
const { PrismaService } = require('../apps/api/dist/prisma/prisma.service');
const { CryptoService } = require('../apps/api/dist/crypto/crypto.service');
const { MediaService } = require("../apps/api/dist/media/media.service");
const { SeedService } = require('../apps/api/dist/seed/seed.service');
const { PortfolioService } = require('../apps/api/dist/portfolio/portfolio.service');
const { VerificationService } = require('../apps/api/dist/verification/verification.service');
const { CvService } = require('../apps/api/dist/cv/cv.service');

async function exportDemo() {
  const db = new PrismaService();
  try {
    if (await db.profile.count() || await db.user.count()) {
      throw new Error('Use a fresh demo database.');
    }
    const crypto = new CryptoService();
    await new SeedService(db, crypto, new MediaService(db, crypto)).seedIfEmpty();
    const portfolio = new PortfolioService(db, crypto);
    const verification = new VerificationService(db, crypto);
    const cv = new CvService(portfolio);
    const data = await portfolio.getPublicPortfolio();
    const records = await Promise.all(data.achievements.map(
      item => verification.getPublicVerification(item.verificationCode)
    ));
    mkdirSync('deploy/demo', { recursive: true });
    writeFileSync('deploy/demo/portfolio.json', JSON.stringify(data, null, 2));
    writeFileSync('deploy/demo/records.json', JSON.stringify(records, null, 2));
    for (const lang of ['vi', 'en']) {
      writeFileSync(`deploy/demo/cv-${lang}.pdf`, await cv.generatePdf(lang));
    }
  } finally {
    await db.$disconnect();
  }
}

exportDemo().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
