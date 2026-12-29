import { CryptoService } from '../src/crypto/crypto.service';

describe('CryptoService (scrypt + SHA-256 + Ed25519)', () => {
  let service: CryptoService;

  beforeAll(() => {
    process.env.JWT_SECRET = 'unit-test-secret-key-at-least-32-characters-long';
    delete process.env.SIGNING_PRIVATE_KEY;
    service = new CryptoService();
  });

  it('hashes and verifies passwords with scrypt and rejects wrong password', () => {
    const hash = service.hashPassword('StrongDemoPass_2026!');
    expect(hash.startsWith('scrypt:')).toBe(true);
    expect(service.verifyPassword('StrongDemoPass_2026!', hash)).toBe(true);
    expect(service.verifyPassword('WrongPass_2026!', hash)).toBe(false);
  });

  it('signs achievements with Ed25519 and detects any metadata or hash tampering', () => {
    const sampleHash = service.sha256Buffer(Buffer.from('vnpt-red-stamp-pdf'));
    const input = {
      verificationCode: 'UTE-VNPT-2026-01',
      titleVi: 'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (9.5/10)',
      issuerVi: 'VNPT Quảng Ngãi',
      issueDate: '26/11/2026',
      evidenceSha256: sampleHash,
    };

    const sig = service.signAchievement(input);
    expect(service.verifyAchievementSignature(input, sig)).toBe(true);

    // Tamper score from 9.5/10 to 10/10
    const tamperedTitle = {
      ...input,
      titleVi: 'Hoàn thành Học kỳ Doanh nghiệp tại VNPT Quảng Ngãi (10/10)',
    };
    expect(service.verifyAchievementSignature(tamperedTitle, sig)).toBe(false);

    // Tamper evidence file by 1 byte
    const tamperedHash = {
      ...input,
      evidenceSha256: service.sha256Buffer(Buffer.from('vnpt-red-stamp-pdf!')),
    };
    expect(service.verifyAchievementSignature(tamperedHash, sig)).toBe(false);
  });

  it('computes real SHA-256 of the bundled VNPT evaluation scan', () => {
    const sha = service.sha256FileIfExists('/evidence/vnpt-eval-p1.jpg');
    expect(sha).toMatch(/^[a-f0-9]{64}$/);
  });

  it('rejects path traversal and arbitrary host file reads in sha256FileIfExists', () => {
    expect(service.sha256FileIfExists('../../../etc/passwd')).toBeNull();
    expect(service.sha256FileIfExists('/etc/passwd')).toBeNull();
    expect(service.sha256FileIfExists('.env')).toBeNull();
    expect(service.sha256FileIfExists('vnpt-eval-p1.jpg\0.png')).toBeNull();
  });
});
