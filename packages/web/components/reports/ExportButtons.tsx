"use client";

import { Button } from "@/components/ui/Button";
import { API_VERSION } from "@app/shared";
import type { ReportListQuery } from "@app/shared";

const API_BASE = `${process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000"}/api/${API_VERSION}`;

interface ExportButtonsProps {
  filters: Partial<ReportListQuery>;
}

function buildExportUrl(format: "csv" | "pdf", filters: Partial<ReportListQuery>) {
  const params = new URLSearchParams({ format });
  if (filters.status) params.set("status", filters.status);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.search) params.set("search", filters.search);
  return `${API_BASE}/reports/export?${params.toString()}`;
}

export function ExportButtons({ filters }: ExportButtonsProps) {
  return (
    <div className="flex gap-2">
      <a
        href={buildExportUrl("csv", filters)}
        download="reports.csv"
        className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors"
      >
        ↓ CSV
      </a>
      <a
        href={buildExportUrl("pdf", filters)}
        download="reports.pdf"
        className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors"
      >
        ↓ PDF
      </a>
    </div>
  );
}
