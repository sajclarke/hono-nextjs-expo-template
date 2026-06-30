import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth/index.js";
import { v1Router } from "./routes/v1/index.js";

// Sentry — production only
if (process.env["NODE_ENV"] === "production") {
  const Sentry = await import("@sentry/node");
  Sentry.init({
    ...(process.env["SENTRY_DSN"] ? { dsn: process.env["SENTRY_DSN"] } : {}),
    environment: process.env["NODE_ENV"] ?? "production",
  });
}

const app = new Hono();

app.use(
  "*",
  cors({
    origin: [
      process.env["WEB_URL"] ?? "http://localhost:3001",
      "http://localhost:3001",
      "http://localhost:3000",
    ],
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    exposeHeaders: ["Content-Disposition"],
  })
);

// Health check
app.get("/health", (c) => c.json({ ok: true, version: "v1" }));

// Better Auth handler
app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// V1 API
app.route("/api/v1", v1Router);

const port = parseInt(process.env["PORT"] ?? "3000", 10);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`API running on http://localhost:${info.port}`);
});
