import { NextRequest } from 'next/server';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export interface RateLimitConfig {
  limit: number;
  window: number; // në sekonda
}

export class RateLimiter {
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig = { limit: 100, window: 60 }) {
    this.config = config;
  }

  /**
   * Get identifier për request (IP ose user id)
   */
  private getIdentifier(request: NextRequest): string {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown';
    
    return `rate-limit:${ip}`;
  }

  /**
   * Check if request is within limits
   */
  isAllowed(request: NextRequest): boolean {
    const key = this.getIdentifier(request);
    const now = Date.now();

    if (!store[key]) {
      store[key] = {
        count: 1,
        resetTime: now + this.config.window * 1000,
      };
      return true;
    }

    const entry = store[key];

    // Reset nëse window ka kaluar
    if (now > entry.resetTime) {
      entry.count = 1;
      entry.resetTime = now + this.config.window * 1000;
      return true;
    }

    // Check limit
    entry.count++;
    return entry.count <= this.config.limit;
  }

  /**
   * Get remaining requests
   */
  getRemaining(request: NextRequest): number {
    const key = this.getIdentifier(request);
    if (!store[key]) return this.config.limit;
    return Math.max(0, this.config.limit - store[key].count);
  }

  /**
   * Get reset time
   */
  getResetTime(request: NextRequest): number {
    const key = this.getIdentifier(request);
    if (!store[key]) return Date.now() + this.config.window * 1000;
    return store[key].resetTime;
  }
}

// Default rate limiters
export const apiLimiter = new RateLimiter({ limit: 100, window: 60 });
export const authLimiter = new RateLimiter({ limit: 5, window: 300 }); // 5 përprovim në 5 minuta
export const uploadLimiter = new RateLimiter({ limit: 10, window: 3600 }); // 10 uploads në orë

// Cleanup old entries çdo 10 minuta
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (now > store[key].resetTime + 60000) {
      delete store[key];
    }
  });
}, 600000);
