import { useState, useEffect } from 'react';
import type {
  Policy,
  PolicyFilters,
  PolicySummary,
  PolicyStatus,
  LineOfBusiness,
} from '../types/policy';
import { POLICY_STATUSES, LINES_OF_BUSINESS } from '../types/policy';

const BASE_URL = 'http://localhost:3001';

function computeSummary(policies: Policy[]): PolicySummary {
  const today = new Date();
  const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  const countByStatus = Object.fromEntries(
    POLICY_STATUSES.map((s) => [s, 0]),
  ) as Record<PolicyStatus, number>;

  const premiumByLOB = Object.fromEntries(
    LINES_OF_BUSINESS.map((l) => [l, 0]),
  ) as Record<LineOfBusiness, number>;

  let expiringWithin30Days = 0;

  for (const p of policies) {
    countByStatus[p.status] = (countByStatus[p.status] ?? 0) + 1;
    premiumByLOB[p.lineOfBusiness] = (premiumByLOB[p.lineOfBusiness] ?? 0) + p.premiumAmount;
    const expiry = new Date(p.expiryDate);
    if (expiry >= today && expiry <= thirtyDaysLater) {
      expiringWithin30Days += 1;
    }
  }

  return { countByStatus, premiumByLOB, expiringWithin30Days };
}

type SummaryFilters = Pick<PolicyFilters, 'status' | 'lineOfBusiness' | 'region'>;

interface UsePolicySummaryResult {
  summary: PolicySummary | null;
  loading: boolean;
  refetch: () => void;
}

// Fetches all matching records (no pagination) to compute dashboard summary stats
export function usePolicySummary(filters: SummaryFilters): UsePolicySummaryResult {
  const [summary, setSummary] = useState<PolicySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async (): Promise<void> => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.status) params.set('status', filters.status);
        if (filters.lineOfBusiness) params.set('lineOfBusiness', filters.lineOfBusiness);
        if (filters.region) params.set('region', filters.region);

        const query = params.toString();
        const url = `${BASE_URL}/policies${query ? `?${query}` : ''}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`Server error: ${res.status}`);

        const policies = (await res.json()) as Policy[];
        setSummary(computeSummary(policies));
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Non-critical: summary failing doesn't break the main table
      } finally {
        setLoading(false);
      }
    };

    void load();
    return () => controller.abort();
  }, [filters.status, filters.lineOfBusiness, filters.region, tick]);

  const refetch = (): void => setTick((t) => t + 1);

  return { summary, loading, refetch };
}
