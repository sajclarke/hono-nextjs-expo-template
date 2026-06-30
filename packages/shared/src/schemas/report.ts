import { z } from "zod";
import { SECONDARY_ATTRIBUTE_OPTIONS, REPORT_STATUSES } from "../constants.js";

export const ReportStatusSchema = z.enum(REPORT_STATUSES);
export type ReportStatus = z.infer<typeof ReportStatusSchema>;

export const ReportSchema = z.object({
  id: z.string().uuid(),
  userId: z.string(),
  text: z.string().min(1, "Address is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  numberTotal: z.number().int().min(1),
  // TODO: Rename secondaryAttribute to match your domain (e.g. hasCasualties, isPriority, isCritical)
  // Update SECONDARY_ATTRIBUTE_OPTIONS in constants.ts and all DB column references accordingly.
  secondaryAttribute: z.enum(SECONDARY_ATTRIBUTE_OPTIONS),
  notes: z.string().optional(),
  imageUrl: z.string().url().optional(),
  status: ReportStatusSchema,
  assignedTo: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Report = z.infer<typeof ReportSchema>;

export const CreateReportInputSchema = z.object({
  text: z.string().min(1, "Address is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  numberTotal: z.number().int().min(1, "At least 1 required"),
  secondaryAttribute: z.enum(SECONDARY_ATTRIBUTE_OPTIONS),
  notes: z.string().optional(),
  imageUrl: z.string().optional(),
});
export type CreateReportInput = z.infer<typeof CreateReportInputSchema>;

export const UpdateReportInputSchema = z.object({
  text: z.string().min(1).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  numberTotal: z.number().int().min(1).optional(),
  secondaryAttribute: z.enum(SECONDARY_ATTRIBUTE_OPTIONS).optional(),
  notes: z.string().optional(),
  imageUrl: z.string().optional(),
  status: ReportStatusSchema.optional(),
  assignedTo: z.string().nullable().optional(),
});
export type UpdateReportInput = z.infer<typeof UpdateReportInputSchema>;

export const ReportListQuerySchema = z.object({
  status: ReportStatusSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type ReportListQuery = z.infer<typeof ReportListQuerySchema>;

export const ExportQuerySchema = z.object({
  format: z.enum(["csv", "pdf"]),
  status: ReportStatusSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  search: z.string().optional(),
});
export type ExportQuery = z.infer<typeof ExportQuerySchema>;
