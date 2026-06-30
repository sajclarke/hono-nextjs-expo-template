import { zValidator } from "@hono/zod-validator";
import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/index.js";
import { comments } from "../../db/schema.js";
import { broadcast } from "../../lib/sse.js";
import { requireAuth } from "../../middleware/auth.js";
import { defaultLimiter } from "../../middleware/rateLimit.js";
import { CreateCommentInputSchema } from "@app/shared";

const app = new Hono<{ Variables: { user: { id: string } } }>();

// GET /reports/:reportId/comments
app.get("/", defaultLimiter, requireAuth, async (c) => {
  const reportId = c.req.param("reportId") ?? "";

  const rows = await db
    .select()
    .from(comments)
    .where(eq(comments.reportId, reportId))
    .orderBy(desc(comments.createdAt));

  return c.json(rows);
});

// POST /reports/:reportId/comments
app.post(
  "/",
  defaultLimiter,
  requireAuth,
  zValidator("json", CreateCommentInputSchema),
  async (c) => {
    const reportId = c.req.param("reportId") ?? "";
    const { text } = c.req.valid("json");
    const currentUser = c.get("user") as { id: string };

    const [comment] = await db
      .insert(comments)
      .values({ reportId, userId: currentUser.id, text })
      .returning();

    if (!comment) {
      return c.json({ error: "Failed to create comment" }, 500);
    }

    await broadcast("comment:created", { reportId, comment });

    return c.json(comment, 201);
  }
);

export { app as commentsRouter };
