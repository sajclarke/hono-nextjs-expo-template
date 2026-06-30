import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, gte, ilike, lte, sql } from "drizzle-orm";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import Papa from "papaparse";
import PDFDocument from "pdfkit";
import { z } from "zod";
import { db } from "../../db/index.js";
import { assignments, comments, reports, user } from "../../db/schema.js";
import { sendNewReportNotification } from "../../lib/email.js";
import { getPresignedUrl } from "../../lib/storage.js";
import { addClient, broadcast, removeClient } from "../../lib/sse.js";
import { requireAdmin, requireAuth } from "../../middleware/auth.js";
import {
  defaultLimiter,
  reportsCreateLimiter,
} from "../../middleware/rateLimit.js";
import {
  CreateReportInputSchema,
  ExportQuerySchema,
  ReportListQuerySchema,
  UpdateReportInputSchema,
} from "@app/shared";

type AppVariables = { user: { id: string; role?: string | null }; session: unknown };
const app = new Hono<{ Variables: AppVariables }>();

async function enrichReport(
  report: typeof reports.$inferSelect & {
    assignedUser?: { id: string; name: string; email: string } | null;
  }
) {
  return {
    ...report,
    imageUrl: report.imageUrl
      ? await getPresignedUrl(report.imageUrl)
      : null,
  };
}

// GET /reports/stream — SSE (must be before /:id)
app.get("/stream", requireAuth, (c) => {
  return streamSSE(c, async (stream) => {
    addClient(stream);
    stream.onAbort(() => removeClient(stream));

    await stream.writeSSE({ data: "connected", event: "connect" });

    while (!stream.closed) {
      await stream.sleep(30_000);
      if (!stream.closed) {
        await stream.writeSSE({ data: "", event: "ping" }).catch(() => {
          removeClient(stream);
        });
      }
    }
  });
});

// GET /reports/export
app.get(
  "/export",
  defaultLimiter,
  requireAdmin,
  zValidator("query", ExportQuerySchema),
  async (c) => {
    const { format, status, from, to, search } = c.req.valid("query");

    const conditions = [];
    if (status) conditions.push(eq(reports.status, status));
    if (from) conditions.push(gte(reports.createdAt, new Date(from)));
    if (to) conditions.push(lte(reports.createdAt, new Date(to)));
    if (search) conditions.push(ilike(reports.text, `%${search}%`));

    const rows = await db
      .select()
      .from(reports)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(reports.createdAt));

    if (format === "csv") {
      const csv = Papa.unparse(
        rows.map((r) => ({
          id: r.id,
          location: r.text,
          latitude: r.latitude,
          longitude: r.longitude,
          count: r.numberTotal,
          secondary_attribute: r.secondaryAttribute,
          status: r.status,
          notes: r.notes ?? "",
          created_at: r.createdAt.toISOString(),
        }))
      );

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="reports.csv"',
        },
      });
    }

    // PDF
    const pdf = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: "A4" });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(18).text("Monkey Reports", { align: "center" });
      doc.moveDown();
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`);
      doc.moveDown();

      const cols = ["Location", "Count", "Status", "Date"];
      const colWidths = [200, 60, 100, 120];
      let x = 40;
      const y = doc.y;

      cols.forEach((col, i) => {
        doc.text(col, x, y, { width: colWidths[i], continued: false });
        x += colWidths[i] ?? 0;
      });

      doc.moveDown(0.5);
      doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(0.5);

      for (const row of rows) {
        if (doc.y > 750) {
          doc.addPage();
        }
        const rowY = doc.y;
        let colX = 40;
        const cells = [
          row.text,
          String(row.numberTotal),
          row.status,
          row.createdAt.toLocaleDateString(),
        ];
        cells.forEach((cell, i) => {
          doc.text(cell, colX, rowY, {
            width: colWidths[i],
            continued: false,
          });
          colX += colWidths[i] ?? 0;
        });
        doc.moveDown(0.3);
      }

      doc.end();
    });

    return new Response(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="reports.pdf"',
      },
    });
  }
);

// GET /reports
app.get(
  "/",
  defaultLimiter,
  requireAuth,
  zValidator("query", ReportListQuerySchema),
  async (c) => {
    const { status, from, to, search, page, limit } = c.req.valid("query");

    const conditions = [];
    if (status) conditions.push(eq(reports.status, status));
    if (from) conditions.push(gte(reports.createdAt, new Date(from)));
    if (to) conditions.push(lte(reports.createdAt, new Date(to)));
    if (search) conditions.push(ilike(reports.text, `%${search}%`));

    const offset = (page - 1) * limit;

    const rows = await db
      .select()
      .from(reports)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(reports.createdAt))
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(reports)
      .where(conditions.length ? and(...conditions) : undefined);

    const enriched = await Promise.all(rows.map(enrichReport));

    return c.json({
      data: enriched,
      total: countResult?.count ?? 0,
      page,
      limit,
    });
  }
);

// POST /reports
app.post(
  "/",
  reportsCreateLimiter,
  requireAuth,
  zValidator("json", CreateReportInputSchema),
  async (c) => {
    const body = c.req.valid("json");
    const currentUser = c.get("user") as { id: string };

    const [report] = await db
      .insert(reports)
      .values({
        userId: currentUser.id,
        text: body.text,
        latitude: body.latitude,
        longitude: body.longitude,
        numberTotal: body.numberTotal,
        secondaryAttribute: body.secondaryAttribute,
        notes: body.notes,
        imageUrl: body.imageUrl,
        status: "new",
      })
      .returning();

    if (!report) {
      return c.json({ error: "Failed to create report" }, 500);
    }

    if (process.env["NODE_ENV"] === "production") {
      db.select({ email: user.email })
        .from(user)
        .where(eq(user.role, "admin"))
        .then((admins) => {
          const emails = admins.map((a) => a.email);
          return sendNewReportNotification(
            {
              id: report.id,
              text: report.text,
              numberTotal: report.numberTotal,
              latitude: report.latitude,
              longitude: report.longitude,
            },
            emails
          );
        })
        .catch(console.error);
    }

    await broadcast("report:created", await enrichReport(report));

    return c.json(await enrichReport(report), 201);
  }
);

// GET /reports/:id
app.get("/:id", defaultLimiter, requireAuth, async (c) => {
  const id = c.req.param("id");

  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, id));

  if (!report) {
    return c.json({ error: "Not found" }, 404);
  }

  const reportComments = await db
    .select()
    .from(comments)
    .where(eq(comments.reportId, id))
    .orderBy(desc(comments.createdAt));

  const [latestAssignment] = await db
    .select()
    .from(assignments)
    .where(eq(assignments.reportId, id))
    .orderBy(desc(assignments.assignedAt))
    .limit(1);

  return c.json({
    ...(await enrichReport(report)),
    comments: reportComments,
    assignment: latestAssignment ?? null,
  });
});

// PATCH /reports/:id
app.patch(
  "/:id",
  defaultLimiter,
  requireAuth,
  zValidator("json", UpdateReportInputSchema),
  async (c) => {
    const id = c.req.param("id");
    const body = c.req.valid("json");

    const [existing] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, id));

    if (!existing) {
      return c.json({ error: "Not found" }, 404);
    }

    const [updated] = await db
      .update(reports)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(reports.id, id))
      .returning();

    if (!updated) {
      return c.json({ error: "Update failed" }, 500);
    }

    const enriched = await enrichReport(updated);
    await broadcast("report:updated", enriched);

    return c.json(enriched);
  }
);

// DELETE /reports/:id (admin)
app.delete("/:id", defaultLimiter, requireAdmin, async (c) => {
  const id = c.req.param("id");

  const [existing] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, id));

  if (!existing) {
    return c.json({ error: "Not found" }, 404);
  }

  await db.delete(reports).where(eq(reports.id, id));

  return c.json({ success: true });
});

// POST /reports/:id/assign (admin)
app.post(
  "/:id/assign",
  defaultLimiter,
  requireAdmin,
  zValidator("json", z.object({ assignedTo: z.string().min(1) })),
  async (c) => {
    const reportId = c.req.param("id");
    const { assignedTo } = c.req.valid("json");
    const currentUser = c.get("user") as { id: string };

    const [report] = await db
      .select()
      .from(reports)
      .where(eq(reports.id, reportId));

    if (!report) {
      return c.json({ error: "Not found" }, 404);
    }

    await db.insert(assignments).values({
      reportId,
      assignedTo,
      assignedBy: currentUser.id,
    });

    const [updated] = await db
      .update(reports)
      .set({ assignedTo, status: "assigned", updatedAt: new Date() })
      .where(eq(reports.id, reportId))
      .returning();

    if (!updated) {
      return c.json({ error: "Update failed" }, 500);
    }

    const enriched = await enrichReport(updated);
    await broadcast("report:updated", enriched);

    return c.json(enriched);
  }
);

export { app as reportsRouter };
