import { Hono } from "hono";
import { uploadFile } from "../../lib/storage.js";
import { requireAuth } from "../../middleware/auth.js";
import { uploadLimiter } from "../../middleware/rateLimit.js";

const app = new Hono();

app.post("/", uploadLimiter, requireAuth, async (c) => {
  const formData = await c.req.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return c.json({ error: "No file provided" }, 400);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = file.type === "image/png" ? "png" : "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const storedFilename = await uploadFile(buffer, filename, file.type);

  return c.json({ filename: storedFilename });
});

export { app as uploadsRouter };
