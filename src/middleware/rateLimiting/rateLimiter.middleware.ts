import { Request, Response, NextFunction } from 'express';
import { RateLimiterRedis, RateLimiterRes } from 'rate-limiter-flexible';
import redisClient from '../../config/redis';
import { asyncHandler } from '../../utils/asyncHandler';
import { RateLimitError } from '../../utils/rateLimitError';

// Global: 100 requests per minute per IP
const globalLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  points: 100,
  duration: 60,
  keyPrefix: 'global',
});

// Login: 5 attempts per 15 minutes per email
export const loginLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  points: 5,
  duration: 15 * 60,
  keyPrefix: 'login',
});

export const globalRateLimiter = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await globalLimiter.consume(req.ip || '');
      next();
    } catch (err: unknown) {
       const rej = err as RateLimiterRes;
      const secs = Math.ceil(rej.msBeforeNext / 1000) || 60;
      throw new RateLimitError(
        'Too many requests from this IP. Please try again later.',
        secs
      );
    }
  }
);

export const loginRateLimiter = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const email = (req.body.email || '').toLowerCase();
    if (!email) return next();

    try {
      await loginLimiter.consume(email);
      next();
    } catch (err: unknown) {
      const rej = err as RateLimiterRes;
      const secs = Math.ceil(rej.msBeforeNext / 1000) || 1;
      throw new RateLimitError(
        `Too many login attempts. Try again in ${secs} seconds.`,
        secs
      );
    }
  }
);
