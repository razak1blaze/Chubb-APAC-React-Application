import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from 'antd';
import { Dashboard } from './Dashboard';
import { usePolicies } from '@/features/dashboard/hooks/usePolicies';
import { usePolicySummary } from '@/features/dashboard/hooks/usePolicySummary';
import type { Policy, PolicySummary } from '@/app/core/models/policy.model';

// Full module mocks are necessary here because Dashboard composes two hooks
// whose fetch calls interleave — vi.spyOn(global, 'fetch') cannot reliably discriminate them
vi.mock('@/features/dashboard/hooks/usePolicies', () => ({ usePolicies: vi.fn() }));
vi.mock('@/features/dashboard/hooks/usePolicySummary', () => ({ usePolicySummary: vi.fn() }));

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

const mockSummary: PolicySummary = {
  countByStatus: { Active: 1, Expired: 0, Pending: 0, Cancelled: 0 },
  premiumByLOB: { Property: 5000, Casualty: 0, 'A&H': 0, Marine: 0 },
  expiringWithin30Days: 0,
};

function setupMocks(): void {
  vi.mocked(usePolicies).mockReturnValue({
    policies: [mockPolicy],
    total: 1,
    loading: false,
    error: null,
    refetch: vi.fn(),
  });
  vi.mocked(usePolicySummary).mockReturnValue({
    summary: mockSummary,
    loading: false,
    refetch: vi.fn(),
  });
}

function renderDashboard(): ReturnType<typeof render> {
  return render(<App><Dashboard /></App>);
}

describe('Dashboard', () => {
  it('renders without crashing', () => {
    setupMocks();
    renderDashboard();
    expect(document.getElementById('dashboard')).toBeInTheDocument();
  });

  it('displays the page title', () => {
    setupMocks();
    renderDashboard();
    expect(screen.getByText('Policy Dashboard')).toBeInTheDocument();
  });

  it('renders the SummaryPanel', () => {
    setupMocks();
    renderDashboard();
    expect(screen.getByText('Policy Overview')).toBeInTheDocument();
  });

  it('renders the FilterBar search input', () => {
    setupMocks();
    renderDashboard();
    expect(
      screen.getByPlaceholderText('Search policy number, name, underwriter…'),
    ).toBeInTheDocument();
  });

  it('renders policy table column headers', () => {
    setupMocks();
    renderDashboard();
    expect(screen.getByRole('columnheader', { name: 'Policy Number' })).toBeInTheDocument();
  });

  it('calls usePolicies with page 1 on initial render', () => {
    setupMocks();
    renderDashboard();
    expect(vi.mocked(usePolicies)).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
    );
  });

  it('calls usePolicySummary with empty filters on initial render', () => {
    setupMocks();
    renderDashboard();
    expect(vi.mocked(usePolicySummary)).toHaveBeenCalledWith(
      expect.objectContaining({ status: '', lineOfBusiness: '', region: '' }),
    );
  });

  it('resets page to 1 when filters change', async () => {
    setupMocks();
    renderDashboard();
    await userEvent.type(
      screen.getByPlaceholderText('Search policy number, name, underwriter…'),
      'POL',
    );
    await waitFor(() => {
      const lastCall = vi.mocked(usePolicies).mock.calls[
        vi.mocked(usePolicies).mock.calls.length - 1
      ];
      expect(lastCall?.[0]?.page).toBe(1);
    });
  });

  it('renders skeleton cards when summaryLoading is true', () => {
    vi.mocked(usePolicies).mockReturnValue({
      policies: [],
      total: 0,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });
    vi.mocked(usePolicySummary).mockReturnValue({
      summary: null,
      loading: true,
      refetch: vi.fn(),
    });
    renderDashboard();
    expect(document.querySelectorAll('.ant-skeleton').length).toBeGreaterThan(0);
  });

  it('renders error alert when policies hook returns an error', () => {
    vi.mocked(usePolicies).mockReturnValue({
      policies: [],
      total: 0,
      loading: false,
      error: 'Server unavailable',
      refetch: vi.fn(),
    });
    vi.mocked(usePolicySummary).mockReturnValue({
      summary: null,
      loading: false,
      refetch: vi.fn(),
    });
    renderDashboard();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Server unavailable')).toBeInTheDocument();
  });
});
