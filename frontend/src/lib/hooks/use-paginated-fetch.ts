import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * Configuration for the usePaginatedFetch hook.
 */
export interface UsePaginatedFetchConfig<T, TParams = Record<string, unknown>> {
  /**
   * The API function to call for fetching data.
   * Should return { items: T[], pagination: { page: number, total: number } }
   */
  fetchFn: (params: TParams & { page: number; limit: number }) => Promise<{
    items: T[];
    pagination: { page: number; total: number };
  }>;
  /** Default limit per page */
  limit?: number;
  /** Additional params to merge into every fetch call */
  defaultParams?: Partial<TParams>;
  /** Entity name for error messages (e.g., "hotels", "rooms") */
  entityName?: string;
  /** Whether to fetch on mount */
  fetchOnMount?: boolean;
}

/**
 * Return type for usePaginatedFetch hook.
 */
export interface UsePaginatedFetchReturn<T, TParams = Record<string, unknown>> {
  items: T[];
  loading: boolean;
  error: string | null;
  page: number;
  limit: number;
  total: number;
  setPage: (page: number) => void;
  refresh: (params?: Partial<TParams>) => Promise<void>;
  updateParams: (params: Partial<TParams>) => void;
}

/**
 * A generic hook for paginated data fetching with search support.
 * Encapsulates common patterns: loading state, error handling, pagination.
 *
 * `setPage` explicitly triggers a refetch (not just a state update).
 * `updateParams` resets to page 1 and refetches.
 */
export function usePaginatedFetch<T, TParams = Record<string, unknown>>({
  fetchFn,
  limit: defaultLimit = 20,
  defaultParams = {} as Partial<TParams>,
  entityName = "items",
  fetchOnMount = true
}: UsePaginatedFetchConfig<T, TParams>): UsePaginatedFetchReturn<T, TParams> {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(fetchOnMount);
  const [error, setError] = useState<string | null>(null);
  const [page, setPageState] = useState(1);
  const [limit] = useState(defaultLimit);
  const [total, setTotal] = useState(0);
  const [params, setParams] = useState<Partial<TParams>>(defaultParams);

  // Refs to avoid stale closures in fetchData
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const fetchData = useCallback(
    async (targetPage: number, overrideParams?: Partial<TParams>) => {
      setLoading(true);
      setError(null);
      try {
        const mergedParams = {
          ...paramsRef.current,
          ...overrideParams,
          page: targetPage,
          limit
        } as TParams & { page: number; limit: number };

        const data = await fetchFn(mergedParams);
        setItems(data.items);
        setTotal(data.pagination.total);
        setPageState(data.pagination.page);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : `Failed to load ${entityName}`;
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, limit, entityName]
  );

  // setPage triggers a refetch — not just a state update
  const setPage = useCallback(
    (newPage: number) => {
      void fetchData(newPage);
    },
    [fetchData]
  );

  // updateParams resets to page 1 and refetches with new params
  const updateParams = useCallback(
    (newParams: Partial<TParams>) => {
      setParams((prev) => ({ ...prev, ...newParams }));
      paramsRef.current = { ...paramsRef.current, ...newParams };
      void fetchData(1, newParams);
    },
    [fetchData]
  );

  // refresh with current page and params
  const refresh = useCallback(
    async (overrideParams?: Partial<TParams>) => {
      await fetchData(page, overrideParams);
    },
    [fetchData, page]
  );

  // Initial fetch on mount
  useEffect(() => {
    if (fetchOnMount) {
      void fetchData(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    items,
    loading,
    error,
    page,
    limit,
    total,
    setPage,
    refresh,
    updateParams
  };
}
