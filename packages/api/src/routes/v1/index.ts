import { Hono } from "hono";
import { sentryErrorHandler } from "../../middleware/sentry.js";
import { commentsRouter } from "./comments.js";
import { reportsRouter } from "./reports.js";
import { statisticsRouter } from "./statistics.js";
import { uploadsRouter } from "./uploads.js";
import { usersRouter } from "./users.js";

export const v1Router = new Hono();

v1Router.use("*", sentryErrorHandler);
v1Router.route("/reports", reportsRouter);
v1Router.route("/reports/:reportId/comments", commentsRouter);
v1Router.route("/statistics", statisticsRouter);
v1Router.route("/users", usersRouter);
v1Router.route("/uploads", uploadsRouter);
