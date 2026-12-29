import { ArgumentsHost, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { LoginRateLimitGuard } from '../src/auth/login-rate-limit.guard';
import { PrismaExceptionFilter } from '../src/common/prisma-exception.filter';

describe('LoginRateLimitGuard & PrismaExceptionFilter', () => {
  it('blocks login attempts exceeding threshold with HTTP 429 and resets after success', () => {
    const guard = new LoginRateLimitGuard().configure({
      maxAttempts: 3,
      windowMs: 60_000,
    });
    const setHeader = jest.fn();
    const fakeReq = {
      ip: '127.0.0.1',
      headers: {},
      body: { email: 'admin@phanvankhanh.id.vn' },
    };
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => fakeReq,
        getResponse: () => ({ setHeader }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(ctx)).toBe(true);
    expect(guard.canActivate(ctx)).toBe(true);
    expect(guard.canActivate(ctx)).toBe(true);

    try {
      guard.canActivate(ctx);
      fail('Expected HTTP 429 exception');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
      expect(setHeader).toHaveBeenCalledWith('Retry-After', expect.any(String));
    }

    guard.resetForRequest(fakeReq as never);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('maps Prisma P2025, P2002, P2003 errors to clean HTTP 404/409/400 responses', () => {
    const filter = new PrismaExceptionFilter();

    const invoke = (code: string, meta?: Record<string, unknown>) => {
      const json = jest.fn();
      const status = jest.fn().mockReturnValue({ json });
      const host = {
        switchToHttp: () => ({
          getResponse: () => ({ status }),
        }),
      } as unknown as ArgumentsHost;
      const err = new Prisma.PrismaClientKnownRequestError('Prisma error', {
        code,
        clientVersion: '6.19.3',
        meta,
      });
      filter.catch(err, host);
      return {
        statusCode: status.mock.calls[0]?.[0],
        body: json.mock.calls[0]?.[0],
      };
    };

    expect(invoke('P2025').statusCode).toBe(HttpStatus.NOT_FOUND);

    const conflict = invoke('P2002', { target: ['slug'] });
    expect(conflict.statusCode).toBe(HttpStatus.CONFLICT);
    expect(conflict.body.message).toContain('slug');

    expect(invoke('P2003').statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(invoke('P9999').statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
  });
});
