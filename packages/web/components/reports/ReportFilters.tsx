"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ReportListQuery } from "@app/shared";
import { REPORT_STATUSES } from "@app/shared";

interface ReportFiltersProps {
  filters: Partial<ReportListQuery>;
  onChange: (filters: Partial<ReportListQuery>) => void;
}

export function ReportFilters({ filters, onChange }: ReportFiltersProps) {
  const [search, setSearch] = useState(filters.search ?? "");

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Status
        </label>
        <select
          value={filters.status ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              status: e.target.value as ReportListQuery["status"] || undefined,
              page: 1,
            })
          }
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All statuses</option>
          {REPORT_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          From
        </label>
        <input
          type="date"
          value={filters.from?.slice(0, 10) ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              from: e.target.value ? `${e.target.value}T00:00:00.000Z` : undefined,
              page: 1,
            })
          }
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          To
        </label>
        <input
          type="date"
          value={filters.to?.slice(0, 10) ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              to: e.target.value ? `${e.target.value}T23:59:59.999Z` : undefined,
              page: 1,
            })
          }
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Search
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onChange({ ...filters, search: search || undefined, page: 1 });
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Search location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
        </form>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setSearch("");
          onChange({ page: 1, limit: 20 });
        }}
      >
        Clear
      </Button>
    </div>
  );
}
