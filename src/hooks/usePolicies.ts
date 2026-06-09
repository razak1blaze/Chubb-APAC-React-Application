import { useState, useEffect } from 'react';
import type { Policy, PolicyFilters, PoliciesPageResponse } from '../types/policy';

const BASE_URL = 'http://localhost:3001';

interface UsePoliciesParams {
  page: number;
  pageSize: number;
  filters: PolicyFilters;
}

interface UsePoliciesResult {
  policies: Policy[];
  total: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function usePolicies({ page, pageSize, filters }: UsePoliciesParams): UsePoliciesResult {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async (): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          _page: String(page),
          _per_page: String(pageSize),
        });

        // Server-side filters — json-server handles exact-match natively
        if (filters.status) params.set('status', filters.status);
        if (filters.lineOfBusiness) params.set('lineOfBusiness', filters.lineOfBusiness);
        if (filters.region) params.set('region', filters.region);
        // TODO (next step): wire search across policyNumber, policyholderName, underwriter
        // TODO (next step): wire effectiveDate_gte / effectiveDate_lte for date range

        const res = await fetch(`${BASE_URL}/policies?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Server error: ${res.status}`);

        const json = (await res.json()) as PoliciesPageResponse;
        setPolicies(json.data);
        setTotal(json.items);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load policies');
      } finally {
        setLoading(false);
      }
    };

    void load();
    return () => controller.abort();
  }, [page, pageSize, filters.status, filters.lineOfBusiness, filters.region, tick]);

  const refetch = (): void => setTick((t) => t + 1);

  return { policies, total, loading, error, refetch };
}
