import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/index.js";
import { user } from "../../db/schema.js";
import { requireAdmin } from "../../middleware/auth.js";
import { defaultLimiter } from "../../middleware/rateLimit.js";
import { UpdateUserRoleInputSchema } from "@app/shared";

const app = new Hono();

// GET /users
app.get("/", defaultLimiter, requireAdmin, async (c) => {
  const users = await db
    .select({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isAnonymous: user.isAnonymous,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(user.createdAt);

  return c.json(users);
});

// PATCH /users/:id/role
app.patch(
  "/:id/role",
  defaultLimiter,
  requireAdmin,
  zValidator("json", UpdateUserRoleInputSchema),
  async (c) => {
    const id = c.req.param("id");
    const { role } = c.req.valid("json");

    const [existing] = await db.select().from(user).where(eq(user.id, id));

    if (!existing) {
      return c.json({ error: "User not found" }, 404);
    }

    const [updated] = await db
      .update(user)
      .set({ role, updatedAt: new Date() })
      .where(eq(user.id, id))
      .returning();

    return c.json(updated);
  }
);

export { app as usersRouter };
