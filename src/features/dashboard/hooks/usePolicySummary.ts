import { useState, useEffect } from 'react';
import type {
  Policy,
  PolicyFilters,
  PolicySummary,
  PolicyStatus,
  LineOfBusiness,
} from '@/app/core/models/policy.model';
import { POLICY_STATUSES, LINES_OF_BUSINESS } from '@/app/core/models/policy.model';
import { fetchAllPolicies } from '@/app/core/services/policyService';
import { loggingService } from '@/infrastructure/logging/loggingService';

type SummaryFilters = Pick<PolicyFilters, 'status' | 'lineOfBusiness' | 'region'>;

interface UsePolicySummaryResult {
  summary: PolicySummary | null;
  loading: boolean;
  refetch: () => void;
}

// Derives dashboard summary stats (counts, premiums, expiry) from the full unfiltered policy list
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
        const policies = await fetchAllPolicies(filters, controller.signal);
        setSummary(computeSummary(policies));
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        loggingService.warn('usePolicySummary: failed to compute summary stats', err);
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
