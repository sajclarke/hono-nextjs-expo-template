"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ReportListQuery } from "@app/shared";

export interface ReportsResponse {
  data: Array<{
    id: string;
    userId: string;
    text: string;
    latitude: number;
    longitude: number;
    numberTotal: number;
    secondaryAttribute: string;
    notes: string | null;
    imageUrl: string | null;
    status: string;
    assignedTo: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  total: number;
  page: number;
  limit: number;
}

export function useReports(params: Partial<ReportListQuery> = {}) {
  return useQuery({
    queryKey: ["reports", params],
    queryFn: () =>
      api.get<ReportsResponse>("/reports", {
        ...(params as Record<string, string | number | undefined>),
      }),
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: ["reports", id],
    queryFn: () =>
      api.get<ReportsResponse["data"][number] & {
        comments: Array<{ id: string; userId: string; text: string; createdAt: string }>;
        assignment: { id: string; assignedTo: string; assignedBy: string } | null;
      }>(`/reports/${id}`),
    enabled: Boolean(id),
  });
}
