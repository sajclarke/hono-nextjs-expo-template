"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Statistics } from "@app/shared";

export function useStatistics() {
  return useQuery({
    queryKey: ["statistics"],
    queryFn: () => api.get<Statistics>("/statistics"),
  });
}
