import { rateLimiter } from "hono-rate-limiter";

function ipKey(c: { req: { header: (key: string) => string | undefined } }) {
  return (
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  );
}

export const defaultLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 120,
  keyGenerator: ipKey,
});

export const reportsCreateLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 10,
  keyGenerator: ipKey,
});

export const signInLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 5,
  keyGenerator: ipKey,
});

export const signUpLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 3,
  keyGenerator: ipKey,
});

export const uploadLimiter = rateLimiter({
  windowMs: 60_000,
  limit: 10,
  keyGenerator: ipKey,
});
