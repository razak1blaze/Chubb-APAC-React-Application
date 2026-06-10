import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { usePolicySummary } from './usePolicySummary';
import type { Policy } from '@/app/core/models/policy.model';

afterEach(() => {
  vi.restoreAllMocks();
});

// Produces a date offset by +days from today in YYYY-MM-DD format
function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const baseFilters = { status: '' as const, lineOfBusiness: '' as const, region: '' };

const mockPolicies: Policy[] = [
  {
    id: '1',
    policyNumber: 'POL-001',
    policyholderName: 'Alice',
    lineOfBusiness: 'Property',
    status: 'Active',
    premiumAmount: 10000,
    currency: 'USD',
    effectiveDate: '2024-01-01',
    expiryDate: addDays(10),
    region: 'Singapore',
    underwriter: 'Bob',
    flaggedForReview: false,
  },
  {
    id: '2',
    policyNumber: 'POL-002',
    policyholderName: 'Carol',
    lineOfBusiness: 'Marine',
    status: 'Expired',
    premiumAmount: 5000,
    currency: 'SGD',
    effectiveDate: '2023-01-01',
    expiryDate: '2024-01-01',
    region: 'Hong Kong',
    underwriter: 'Dave',
    flaggedForReview: false,
  },
];

function makeResponse(body: unknown, ok = true): Response {
  return { ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) } as Response;
}

describe('usePolicySummary', () => {
  it('starts in loading state', () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    expect(result.current.loading).toBe(true);
  });

  it('computes countByStatus correctly', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.summary?.countByStatus.Active).toBe(1);
    expect(result.current.summary?.countByStatus.Expired).toBe(1);
    expect(result.current.summary?.countByStatus.Pending).toBe(0);
  });

  it('computes premiumByLOB correctly', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.summary?.premiumByLOB.Property).toBe(10000);
    expect(result.current.summary?.premiumByLOB.Marine).toBe(5000);
  });

  it('counts policies expiring within 30 days', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    await waitFor(() => expect(result.current.loading).toBe(false));
    // POL-001 expires in 10 days (within 30), POL-002 is already expired
    expect(result.current.summary?.expiringWithin30Days).toBe(1);
  });

  it('leaves summary null on fetch failure', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Network error'));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.summary).toBeNull();
  });

  it('includes status filter in the URL', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    renderHook(() => usePolicySummary({ ...baseFilters, status: 'Active' }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('status=Active'),
        expect.anything(),
      );
    });
  });

  it('re-fetches when refetch() is called', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPolicies));
    const { result } = renderHook(() => usePolicySummary(baseFilters));
    await waitFor(() => expect(result.current.loading).toBe(false));
    const callsBefore = fetchSpy.mock.calls.length;
    result.current.refetch();
    await waitFor(() => expect(fetchSpy.mock.calls.length).toBeGreaterThan(callsBefore));
  });
});
