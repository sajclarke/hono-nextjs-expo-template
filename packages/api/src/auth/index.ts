import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous, admin } from "better-auth/plugins";
import { db } from "../db/index.js";
import * as schema from "../db/schema.js";
import { sendPasswordReset } from "../lib/email.js";

export const auth = betterAuth({
  secret: process.env["BETTER_AUTH_SECRET"] ?? "dev-secret-change-in-production",
  baseURL: process.env["BETTER_AUTH_URL"] ?? "http://localhost:3000",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      await sendPasswordReset(user.email, url);
    },
  },
  plugins: [
    anonymous(),
    admin({
      defaultRole: "user",
      adminRole: "admin",
    }),
  ],
  trustedOrigins: [
    process.env["WEB_URL"] ?? "http://localhost:3001",
    "http://localhost:3001",
    "http://localhost:3000",
  ],
});

export type Auth = typeof auth;
