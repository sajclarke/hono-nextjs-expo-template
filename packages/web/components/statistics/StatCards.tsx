import type { Statistics } from "@app/shared";
import { Skeleton } from "@/components/ui/Skeleton";

interface StatCardsProps {
  stats: Statistics | undefined;
  isLoading: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  acknowledged: "Acknowledged",
  assigned: "Assigned",
  resolved: "Resolved",
};

export function StatCards({ stats, isLoading }: StatCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Total Reports</p>
        <p className="text-3xl font-bold text-gray-900">{stats?.totalReports ?? 0}</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <p className="text-sm text-gray-500">Registered Users</p>
        <p className="text-3xl font-bold text-gray-900">{stats?.totalUsers ?? 0}</p>
      </div>
      {stats?.byStatus.map((s) => (
        <div key={s.status} className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">{STATUS_LABELS[s.status] ?? s.status}</p>
          <p className="text-3xl font-bold text-gray-900">{s.count}</p>
        </div>
      ))}
    </div>
  );
}
