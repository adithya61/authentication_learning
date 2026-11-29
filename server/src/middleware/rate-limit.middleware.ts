import type { NextFunction, Request, Response } from "express";

/*

limiit = {
    ip: {
        count: number,
        windowEnd: new Date() + 60 * 1000 ms;
    },
}

1. get client ip

2. limits at 10 requests per minute.

    if(and [...][windowEnd] > new Date()) limit[ip][count]++; reset [..][windowEnd] = new Date() + 60 and count = 1; next();

3. limit[currentclientip][++count] > 15  => return res."rate limited"


4. 

reject: if count > 15 and within windowperiod.
reset : outside windowperiod.
next() : count < 15 and now < windowEnd.

*/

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
