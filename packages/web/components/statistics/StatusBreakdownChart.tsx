"use client";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";
import type { Statistics } from "@app/shared";

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS: Record<string, string> = {
  new: "#ef4444",
  acknowledged: "#f97316",
  assigned: "#3b82f6",
  resolved: "#22c55e",
};

interface StatusBreakdownChartProps {
  data: Statistics["byStatus"];
}

export function StatusBreakdownChart({ data }: StatusBreakdownChartProps) {
  const chartData = {
    labels: data.map((d) => d.status),
    datasets: [
      {
        data: data.map((d) => d.count),
        backgroundColor: data.map((d) => COLORS[d.status] ?? "#6b7280"),
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="font-semibold text-gray-700 mb-4">Status Breakdown</h3>
      <div className="flex justify-center">
        <div className="w-64">
          <Doughnut data={chartData} options={{ plugins: { legend: { position: "bottom" } } }} />
        </div>
      </div>
    </div>
  );
}
