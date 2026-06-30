import { z } from "zod";
import { ReportStatusSchema } from "./report.js";

export const StatusCountSchema = z.object({
  status: ReportStatusSchema,
  count: z.number().int(),
});
export type StatusCount = z.infer<typeof StatusCountSchema>;

export const DailyReportSchema = z.object({
  date: z.string(),
  count: z.number().int(),
});
export type DailyReport = z.infer<typeof DailyReportSchema>;

export const StatisticsSchema = z.object({
  totalReports: z.number().int(),
  totalUsers: z.number().int(),
  byStatus: z.array(StatusCountSchema),
  dailyReports: z.array(DailyReportSchema),
});
export type Statistics = z.infer<typeof StatisticsSchema>;
