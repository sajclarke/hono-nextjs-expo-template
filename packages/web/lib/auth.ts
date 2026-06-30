import { betterAuth } from "better-auth";
import { anonymous, admin } from "better-auth/plugins";

// Better Auth's built-in pg connector works with both:
//   - Docker Postgres in local dev
//   - Neon pooled connection (DATABASE_URL) on Vercel in production
// For Neon, use the pooled URL (PgBouncer) here.
// Migrations use DATABASE_URL_UNPOOLED (direct) via drizzle-kit in packages/api.
export const auth = betterAuth({
  secret: process.env["BETTER_AUTH_SECRET"] ?? "dev-secret-change-in-production",
  baseURL: process.env["BETTER_AUTH_URL"] ?? "http://localhost:3000",
  database: {
    provider: "pg",
    url:
      process.env["DATABASE_URL"] ??
      "postgresql://app:app@localhost:5432/appdb",
  },
  emailAndPassword: { enabled: true },
  plugins: [anonymous(), admin()],
  trustedOrigins: [
    process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000",
    "http://localhost:3001",
  ],
});
