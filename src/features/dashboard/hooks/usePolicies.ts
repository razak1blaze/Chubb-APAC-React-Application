import { useState, useEffect } from 'react';
import type { Policy, PolicyFilters } from '@/app/core/models/policy.model';
import { fetchPoliciesPage } from '@/app/core/services/policyService';
import { loggingService } from '@/infrastructure/logging/loggingService';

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

// Fetches a paginated page of policies, re-fetching when filters or page changes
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
        const result = await fetchPoliciesPage(page, pageSize, filters, controller.signal);
        setPolicies(result.data);
        setTotal(result.items);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        loggingService.error('usePolicies: failed to fetch policies page', err);
        setError(err instanceof Error ? err.message : 'Failed to load policies');
      } finally {
        setLoading(false);
      }
    };

    void load();
    return () => controller.abort();
  }, [page, pageSize, filters.status, filters.lineOfBusiness, filters.region, filters.search, tick]);

  const refetch = (): void => setTick((t) => t + 1);

  return { policies, total, loading, error, refetch };
}
