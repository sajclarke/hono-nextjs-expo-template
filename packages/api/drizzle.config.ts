import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Prefer the direct (non-pooled) URL for migrations — PgBouncer doesn't support DDL.
    // On Neon: set DATABASE_URL_UNPOOLED to the direct connection string.
    // Locally (Docker): both vars point to the same URL.
    url:
      process.env["DATABASE_URL_UNPOOLED"] ??
      process.env["DATABASE_URL"] ??
      "postgresql://app:app@localhost:5432/appdb",
  },
});
