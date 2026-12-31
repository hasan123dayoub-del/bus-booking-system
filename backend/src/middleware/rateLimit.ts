import { rateLimit } from "express-rate-limit";

/**
 * Per-IP request limits, answered in the API's error shape ({ code, message }).
 * On Vercel each function instance keeps its own counters, so the limits are per instance:
 * enough to stop password guessing and floods from one address.
 */
const limited = (message: string) => ({ code: "RATE_LIMITED", message });

/** Login and registration: 10 tries a minute per address, against password guessing. */
export const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: limited("محاولات كثيرة، انتظر دقيقة ثم حاول مجدداً"),
});

/** Everything else under /api: 300 requests a minute per address (a busy reception desk stays far below). */
export const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: limited("طلبات كثيرة، انتظر قليلاً ثم حاول مجدداً"),
});
