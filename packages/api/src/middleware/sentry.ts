import type { Context, Next } from "hono";

export async function sentryErrorHandler(
  c: Context,
  next: Next
): Promise<Response | void> {
  try {
    await next();
  } catch (err) {
    if (process.env["NODE_ENV"] === "production") {
      const Sentry = await import("@sentry/node");
      Sentry.captureException(err);
    }
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  }
}
