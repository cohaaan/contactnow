import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redis from '../utils/redis.js';

export const apiLimiter = rateLimit({
  store: new RedisStore({
    // @ts-ignore - Redis client compatibility
    client: redis,
    prefix: 'rl:api:',
  }),
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  store: new RedisStore({
    // @ts-ignore
    client: redis,
    prefix: 'rl:auth:',
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per 15 minutes
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
});

export const messageLimiter = rateLimit({
  store: new RedisStore({
    // @ts-ignore
    client: redis,
    prefix: 'rl:msg:',
  }),
  windowMs: 10 * 1000, // 10 seconds
  max: 10, // 10 messages per 10 seconds
  message: 'Too many messages sent, please slow down.',
  keyGenerator: (req) => {
    return `${req.user?.id || req.ip}:${req.params.channelId || req.params.groupId}`;
  },
});
