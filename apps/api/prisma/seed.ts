import { PrismaService } from '../src/prisma/prisma.service';
import { CryptoService } from '../src/crypto/crypto.service';
import { MediaService } from '../src/media/media.service';
import { SeedService } from '../src/seed/seed.service';

async function main() {
  const prisma = new PrismaService();
  await prisma.$connect();
  try {
    const crypto = new CryptoService();
    const media = new MediaService(prisma, crypto);
    const seeder = new SeedService(prisma, crypto, media);
    await seeder.seedIfEmpty();
    console.log('Seed completed cleanly.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
