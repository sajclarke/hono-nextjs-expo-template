import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import type { Report } from "@app/shared";
import { api } from "@/src/utils/api";

export function usePosts() {
  const [posts, setPosts] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get<Report[]>("/reports");
      setPosts(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reports");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    // Poll every 30 s
    timer.current = setInterval(() => {
      void refresh();
    }, 30_000);
    // Refetch when the app comes back to the foreground
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      if (timer.current) clearInterval(timer.current);
      sub.remove();
    };
  }, [refresh]);

  return { posts, isLoading, error, refresh };
}
