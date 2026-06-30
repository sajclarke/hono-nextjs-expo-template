"use client";

import { StatCards } from "@/components/statistics/StatCards";
import { ReportsChart } from "@/components/statistics/ReportsChart";
import { StatusBreakdownChart } from "@/components/statistics/StatusBreakdownChart";
import { useStatistics } from "@/hooks/useStatistics";

export default function StatisticsPage() {
  const { data: stats, isLoading } = useStatistics();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Statistics</h1>
      <StatCards stats={stats} isLoading={isLoading} />
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ReportsChart data={stats.dailyReports} />
          <StatusBreakdownChart data={stats.byStatus} />
        </div>
      )}
    </div>
  );
}
