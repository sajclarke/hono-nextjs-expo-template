import { useEffect, useState } from "react";
import { MOCK_REPORTS, subscribeToMockChanges } from "@/src/mocks/reports";

/** Drop-in replacement for usePosts — returns mock data with a simulated delay.
 *  Automatically re-renders when mockUpdateReport / mockDeleteReport are called. */
export function useMockPosts() {
  const [isLoading, setIsLoading] = useState(true);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  // Re-render whenever mock data is mutated from the details screen
  useEffect(() => subscribeToMockChanges(() => forceUpdate((n) => n + 1)), []);

  return {
    posts: isLoading ? [] : MOCK_REPORTS,
    isLoading,
    error: null as string | null,
    refresh: () => forceUpdate((n) => n + 1),
  };
}
