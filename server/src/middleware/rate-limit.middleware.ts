import type { NextFunction, Request, Response } from "express";

interface RateLimitInfo {
  count: number;
  window: number;
}

const rateLimitter = (timePeriod: number, maxReq: number) => {
  const limit: Record<string, RateLimitInfo> = {};
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || "unknown";
    const entry = limit[ip];
    const now = Date.now();

    if (entry) entry.count++;

    if (!entry || entry.window < now) {
      limit[ip] = { count: 1, window: now + timePeriod * 1000 };
      return next();
    }
    if (entry.count > maxReq && entry.window > now)
      return res
        .status(429)
        .json({ success: false, msg: "Too many requests." });

    return next();
  };
};

export const authLimitter = rateLimitter(60 * 15, 5); // 15 mintes 5 requests max.
export const writeLimitter = rateLimitter(60, 25); // 1 minute, 25 requests max.
export const readLimitter = rateLimitter(60, 80); // 1 minute, 80 requests max.
