import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchPoliciesPage, fetchAllPolicies, flagPolicyForReview } from './policyService';
import * as apiClientModule from '@/infrastructure/interceptors/apiClient';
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

describe('fetchPoliciesPage', () => {
  it('calls apiClient.get with correct pagination params', async () => {
    const getSpy = vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue(mockPageResponse);
    await fetchPoliciesPage(1, 10, DEFAULT_FILTERS);
    expect(getSpy).toHaveBeenCalledWith(
      expect.stringContaining('_page=1'),
      undefined,
    );
    expect(getSpy).toHaveBeenCalledWith(
      expect.stringContaining('_per_page=10'),
      undefined,
    );
  });

  it('includes status filter param when set', async () => {
    const getSpy = vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue(mockPageResponse);
    await fetchPoliciesPage(1, 10, { ...DEFAULT_FILTERS, status: 'Active' });
    expect(getSpy).toHaveBeenCalledWith(expect.stringContaining('status=Active'), undefined);
  });

  it('includes _where OR param when search is set', async () => {
    const getSpy = vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue(mockPageResponse);
    await fetchPoliciesPage(1, 10, { ...DEFAULT_FILTERS, search: 'POL-001' });
    const url = String((getSpy.mock.calls[0] as [string])[0]);
    expect(url).toContain('_where=');
    expect(decodeURIComponent(url)).toContain('policyNumber');
    expect(decodeURIComponent(url)).toContain('policyholderName');
    expect(decodeURIComponent(url)).toContain('underwriter');
    expect(decodeURIComponent(url)).toContain('POL-001');
  });

  it('omits _where param when search is empty', async () => {
    const getSpy = vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue(mockPageResponse);
    await fetchPoliciesPage(1, 10, DEFAULT_FILTERS);
    const url = String((getSpy.mock.calls[0] as [string])[0]);
    expect(url).not.toContain('_where');
  });

  it('returns the response from apiClient', async () => {
    vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue(mockPageResponse);
    const result = await fetchPoliciesPage(1, 10, DEFAULT_FILTERS);
    expect(result).toEqual(mockPageResponse);
  });
});

describe('fetchAllPolicies', () => {
  it('calls apiClient.get without pagination params', async () => {
    const getSpy = vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue([mockPolicy]);
    await fetchAllPolicies(DEFAULT_FILTERS);
    expect(getSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('_page'),
      undefined,
    );
  });

  it('returns the array of policies', async () => {
    vi.spyOn(apiClientModule.apiClient, 'get').mockResolvedValue([mockPolicy]);
    const result = await fetchAllPolicies(DEFAULT_FILTERS);
    expect(result).toEqual([mockPolicy]);
  });
});

describe('flagPolicyForReview', () => {
  it('calls apiClient.patch with flaggedForReview: true', async () => {
    const patchSpy = vi.spyOn(apiClientModule.apiClient, 'patch').mockResolvedValue(undefined);
    await flagPolicyForReview('42');
    expect(patchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/policies/42'),
      { flaggedForReview: true },
    );
  });
});
