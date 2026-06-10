import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { usePolicies } from './usePolicies';
import type { Policy, PoliciesPageResponse } from '@/app/core/models/policy.model';
import { DEFAULT_FILTERS } from '@/app/core/models/policy.model';

afterEach(() => {
  vi.restoreAllMocks();
});

const mockPolicy: Policy = {
  id: '1',
  policyNumber: 'POL-001',
  policyholderName: 'Jane Doe',
  lineOfBusiness: 'Property',
  status: 'Active',
  premiumAmount: 5000,
  currency: 'USD',
  effectiveDate: '2024-01-01',
  expiryDate: '2025-01-01',
  region: 'Singapore',
  underwriter: 'John Smith',
  flaggedForReview: false,
};

const mockPageResponse: PoliciesPageResponse = {
  first: 1,
  prev: null,
  next: null,
  last: 1,
  pages: 1,
  items: 1,
  data: [mockPolicy],
};

function makeResponse(body: unknown, ok = true): Response {
  return { ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) } as Response;
}

describe('usePolicies', () => {
  it('starts in loading state', () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    const { result } = renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    expect(result.current.loading).toBe(true);
  });

  it('returns policies and total on successful fetch', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    const { result } = renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.policies).toEqual([mockPolicy]);
    expect(result.current.total).toBe(1);
    expect(result.current.error).toBeNull();
  });

  it('sets error state when fetch returns non-ok response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}, false));
    const { result } = renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeTruthy();
  });

  it('sets error state when fetch throws a network error', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const { result } = renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeTruthy();
  });

  it('includes status filter in the fetch URL', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: { ...DEFAULT_FILTERS, status: 'Active' } }),
    );
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('status=Active'),
        expect.anything(),
      );
    });
  });

  it('includes lineOfBusiness filter in the fetch URL', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    renderHook(() =>
      usePolicies({
        page: 1,
        pageSize: 10,
        filters: { ...DEFAULT_FILTERS, lineOfBusiness: 'Marine' },
      }),
    );
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('lineOfBusiness=Marine'),
        expect.anything(),
      );
    });
  });

  it('includes _where OR param for search across policyNumber, policyholderName, underwriter', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: { ...DEFAULT_FILTERS, search: 'POL-001' } }),
    );
    await waitFor(() => {
      const url = decodeURIComponent(String((fetchSpy.mock.calls[0] as [string])[0]));
      expect(url).toContain('_where=');
      expect(url).toContain('policyNumber');
      expect(url).toContain('policyholderName');
      expect(url).toContain('underwriter');
      expect(url).toContain('POL-001');
    });
  });

  it('omits empty filter keys from the URL', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => {
      const url = String((fetchSpy.mock.calls[0] as unknown[])[0]);
      expect(url).not.toContain('status=');
    });
  });

  it('sends page and pageSize params', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse(mockPageResponse));
    renderHook(() =>
      usePolicies({ page: 2, pageSize: 20, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('_page=2'),
        expect.anything(),
      );
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('_per_page=20'),
        expect.anything(),
      );
    });
  });

  it('re-fetches when refetch() is called', async () => {
    const fetchSpy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue(makeResponse(mockPageResponse));
    const { result } = renderHook(() =>
      usePolicies({ page: 1, pageSize: 10, filters: DEFAULT_FILTERS }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    const callsBefore = fetchSpy.mock.calls.length;
    result.current.refetch();
    await waitFor(() => expect(fetchSpy.mock.calls.length).toBeGreaterThan(callsBefore));
  });
});
