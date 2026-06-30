import * as Sentry from "@sentry/nextjs";

if (process.env["NODE_ENV"] === "production") {
  Sentry.init({
    ...(process.env["NEXT_PUBLIC_SENTRY_DSN"]
      ? { dsn: process.env["NEXT_PUBLIC_SENTRY_DSN"] }
      : {}),
    tracesSampleRate: 0.1,
  });
}
