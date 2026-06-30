"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { ReportTable } from "@/components/reports/ReportTable";
import { ReportSidebar } from "@/components/reports/ReportSidebar";
import { ExportButtons } from "@/components/reports/ExportButtons";
import { useReports } from "@/hooks/useReports";
import { useSSE } from "@/hooks/useSSE";
import type { ReportListQuery } from "@app/shared";
import type { ReportsResponse } from "@/hooks/useReports";
import { Button } from "@/components/ui/Button";

const ReportMap = dynamic(
  () => import("@/components/reports/ReportMap").then((m) => m.ReportMap),
  { ssr: false, loading: () => <div className="h-full w-full bg-gray-100 rounded-lg animate-pulse" /> }
);

type Report = ReportsResponse["data"][number];

export default function HomePage() {
  useSSE();

  const [filters, setFilters] = useState<Partial<ReportListQuery>>({
    page: 1,
    limit: 20,
  });
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [view, setView] = useState<"map" | "table">("map");

  const { data, isLoading } = useReports(filters);
  const reports = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <div className="flex items-center gap-3">
          <ExportButtons filters={filters} />
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            <button
              onClick={() => setView("map")}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${view === "map" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Map
            </button>
            <button
              onClick={() => setView("table")}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${view === "table" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      <ReportFilters filters={filters} onChange={setFilters} />

      {view === "map" ? (
        <div className="flex gap-4 h-[600px]">
          <div className="flex-1 rounded-lg overflow-hidden border border-gray-200">
            <ReportMap
              reports={reports}
              onSelect={(r) => setSelectedReport(r)}
            />
          </div>
          <ReportSidebar
            report={selectedReport}
            onClose={() => setSelectedReport(null)}
          />
        </div>
      ) : (
        <div>
          <ReportTable
            data={reports}
            isLoading={isLoading}
            onRowClick={(r) => setSelectedReport(r)}
          />
          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <span>
              {data?.total ?? 0} total reports
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={!filters.page || filters.page <= 1}
                onClick={() =>
                  setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))
                }
              >
                ← Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={
                  !data ||
                  (filters.page ?? 1) * (filters.limit ?? 20) >= data.total
                }
                onClick={() =>
                  setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))
                }
              >
                Next →
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
