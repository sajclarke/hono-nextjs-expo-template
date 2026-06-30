"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

const API_BASE = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000";

export function useSSE() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const es = new EventSource(`${API_BASE}/api/v1/reports/stream`, {
      withCredentials: true,
    });

    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
      void queryClient.invalidateQueries({ queryKey: ["statistics"] });
    };

    es.addEventListener("report:created", invalidate);
    es.addEventListener("report:updated", invalidate);
    es.addEventListener("comment:created", invalidate);

    return () => {
      es.close();
    };
  }, [queryClient]);
}
