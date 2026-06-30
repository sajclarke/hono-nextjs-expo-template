import { count, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/index.js";
import { reports, user } from "../../db/schema.js";
import { requireAuth } from "../../middleware/auth.js";
import { defaultLimiter } from "../../middleware/rateLimit.js";

const app = new Hono();

app.get("/", defaultLimiter, requireAuth, async (c) => {
  const [totalReportsResult] = await db
    .select({ count: count() })
    .from(reports);

  const [totalUsersResult] = await db
    .select({ count: count() })
    .from(user)
    .where(eq(user.isAnonymous, false));

  const byStatus = await db
    .select({ status: reports.status, count: count() })
    .from(reports)
    .groupBy(reports.status);

  const dailyReports = await db
    .select({
      date: sql<string>`DATE(created_at)::text`,
      count: count(),
    })
    .from(reports)
    .groupBy(sql`DATE(created_at)`)
    .orderBy(sql`DATE(created_at)`);

  return c.json({
    totalReports: totalReportsResult?.count ?? 0,
    totalUsers: totalUsersResult?.count ?? 0,
    byStatus: byStatus.map((s) => ({ status: s.status, count: s.count })),
    dailyReports: dailyReports.map((d) => ({
      date: d.date,
      count: d.count,
    })),
  });
});

export { app as statisticsRouter };
