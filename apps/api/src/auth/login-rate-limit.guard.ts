import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface LoginRateLimitOptions {
  maxAttempts?: number;
  windowMs?: number;
}

@Injectable()
export class LoginRateLimitGuard implements CanActivate {
  private maxAttempts = 10;
  private windowMs = 5 * 60 * 1000;
  private readonly buckets = new Map<string, RateBucket>();

  configure(options: LoginRateLimitOptions): this {
    if (options.maxAttempts !== undefined) {
      this.maxAttempts = options.maxAttempts;
    }
    if (options.windowMs !== undefined) {
      this.windowMs = options.windowMs;
    }
    return this;
  }

  private buildKey(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])
        ?.trim() ||
      req.ip ||
      'unknown';
    const rawEmail =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    return `${ip}:${rawEmail}`;
  }

  private pruneExpired(now: number) {
    if (this.buckets.size < 200) return;
    for (const [k, b] of this.buckets.entries()) {
      if (b.resetAt <= now) {
        this.buckets.delete(k);
      }
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const now = Date.now();
    this.pruneExpired(now);

    const key = this.buildKey(req);
    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    if (existing.count >= this.maxAttempts) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      );
      if (typeof res?.setHeader === 'function') {
        res.setHeader('Retry-After', String(retryAfterSec));
      }
      throw new HttpException(
        `Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau ${retryAfterSec} giây.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    existing.count += 1;
    return true;
  }

  resetForRequest(req: Request): void {
    this.buckets.delete(this.buildKey(req));
  }
}
