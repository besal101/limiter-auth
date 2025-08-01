import type { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import type Redis from "ioredis";

export class RateLimitController {
  private loginUserLimiter: any;
  private blockedIPs: Map<string, number>;
  private redisClient: Redis;

  constructor(redisClient: Redis) {
    this.redisClient = redisClient;
    this.blockedIPs = new Map<string, number>();
    this.initializeRateLimiter();
    this.startCleanupInterval();
  }

  private initializeRateLimiter() {
    this.redisClient.on("ready", () => {
      this.loginUserLimiter = rateLimit({
        windowMs: 1 * 60 * 1000,
        max: 5,
        keyGenerator: (req) => {
          const userId = req.body?.userId;
          const ip = (req as any).clientIP || req.ip;
          console.log(userId);
          return userId || ip;
        },
        message: {
          status: 429,
          error: "Too many login attempts, please try again in 1 minute",
        },
        standardHeaders: true,
        legacyHeaders: false,
      });
    });
  }

  private startCleanupInterval() {
    setInterval(() => this.cleanExpiredBlocks(), 5 * 60 * 1000);
  }

  private cleanExpiredBlocks() {
    const now = Date.now();
    for (const [ip, expireTime] of this.blockedIPs.entries()) {
      if (now > expireTime) {
        this.blockedIPs.delete(ip);
      }
    }
  }

  public handleRateLimit = (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (this.loginUserLimiter) {
      this.loginUserLimiter(req, res, next);
    } else {
      next();
    }
  };

  public handleIPBlock = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const ip = (req as any).clientIP;

      if (!ip) {
        res.status(400).json({ error: "Unable to determine IP address" });
        return;
      }

      // Check local cache first
      const cachedExpiry = this.blockedIPs.get(ip);
      if (cachedExpiry && Date.now() < cachedExpiry) {
        res.status(403).json({ error: "IP address is blocked" });
        return;
      }

      // If expired in cache, remove it
      if (cachedExpiry && Date.now() >= cachedExpiry) {
        this.blockedIPs.delete(ip);
      }

      // Check Redis only if not in local cache or expired
      if (!cachedExpiry) {
        const blockData = await this.redisClient.get(`blocked:${ip}`);
        if (blockData) {
          const ttl = await this.redisClient.ttl(`blocked:${ip}`);
          if (ttl > 0) {
            this.blockedIPs.set(ip, Date.now() + ttl * 1000);
            res.status(403).json({ error: "IP address is blocked" });
            return;
          }
        }
      }

      next();
    } catch (error) {
      console.error("IP blocking middleware error:", error);
      next();
    }
  };
}
