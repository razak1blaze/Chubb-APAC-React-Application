import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from 'antd';
import { PolicyTable } from './PolicyTable';
import type { Policy } from '@/app/core/models/policy.model';
import * as policyServiceModule from '@/app/core/services/policyService';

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

const defaults = {
  policies: [mockPolicy],
  total: 1,
  loading: false,
  error: null as string | null,
  page: 1,
  pageSize: 10,
  onPageChange: vi.fn(),
  onFlagSuccess: vi.fn(),
};

// Wraps with antd App because PolicyTable uses App.useApp() for notifications
function renderTable(props: Partial<typeof defaults> = {}): ReturnType<typeof render> {
  return render(
    <App>
      <PolicyTable {...defaults} {...props} />
    </App>,
  );
}

describe('PolicyTable', () => {
  it('renders without crashing', () => {
    renderTable();
    expect(document.getElementById('policy-table-container')).toBeInTheDocument();
  });

  it('renders the Policy Number column header', () => {
    renderTable();
    expect(screen.getByRole('columnheader', { name: 'Policy Number' })).toBeInTheDocument();
  });

  it('renders the Policyholder Name column header', () => {
    renderTable();
    expect(screen.getByRole('columnheader', { name: 'Policyholder Name' })).toBeInTheDocument();
  });

  it('renders the Status column header', () => {
    renderTable();
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
  });

  it('renders the Date Range column header', () => {
    renderTable();
    expect(screen.getByRole('columnheader', { name: 'Date Range' })).toBeInTheDocument();
  });

  it('displays policy number in the table', () => {
    renderTable();
    expect(screen.getByText('POL-001')).toBeInTheDocument();
  });

  it('displays the date range for the policy', () => {
    renderTable();
    expect(screen.getByText('2024-01-01 → 2025-01-01')).toBeInTheDocument();
  });

  it('renders Status and LOB as antd Tags', () => {
    renderTable();
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Property').length).toBeGreaterThan(0);
  });

  it('renders an error Alert when error prop is set', () => {
    renderTable({ policies: [], error: 'Network error' });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('does not render the table on error', () => {
    renderTable({ policies: [], error: 'Network error' });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('does not show the bulk toolbar when no rows are selected', () => {
    renderTable();
    expect(screen.queryByRole('region', { name: /bulk actions/i })).not.toBeInTheDocument();
  });

  it('shows the bulk toolbar after selecting a row', async () => {
    renderTable();
    const checkboxes = screen.getAllByRole('checkbox');
    await userEvent.click(checkboxes[1]!);
    expect(screen.getByRole('region', { name: /bulk actions toolbar/i })).toBeInTheDocument();
  });

  it('displays the selected count in the toolbar', async () => {
    renderTable();
    const checkboxes = screen.getAllByRole('checkbox');
    await userEvent.click(checkboxes[1]!);
    expect(screen.getByText('1 policy selected')).toBeInTheDocument();
  });

  it('clears selection when clear button is clicked', async () => {
    renderTable();
    const checkboxes = screen.getAllByRole('checkbox');
    await userEvent.click(checkboxes[1]!);
    await userEvent.click(screen.getByRole('button', { name: /clear selection/i }));
    expect(screen.queryByRole('region', { name: /bulk actions/i })).not.toBeInTheDocument();
  });

  it('calls flagPolicyForReview and onFlagSuccess on flag action', async () => {
    const flagSpy = vi.spyOn(policyServiceModule, 'flagPolicyForReview').mockResolvedValue(undefined);
    const onFlagSuccess = vi.fn();
    renderTable({ onFlagSuccess });
    const checkboxes = screen.getAllByRole('checkbox');
    await userEvent.click(checkboxes[1]!);
    await userEvent.click(screen.getByRole('button', { name: /flag selected policies/i }));
    await waitFor(() => expect(flagSpy).toHaveBeenCalledWith('1'));
    await waitFor(() => expect(onFlagSuccess).toHaveBeenCalled());
  });

  it('shows the total policies count in pagination', () => {
    renderTable({ total: 42 });
    expect(screen.getByText('Total 42 policies')).toBeInTheDocument();
  });

  it('matches snapshot', () => {
    const { asFragment } = renderTable();
    expect(asFragment()).toMatchSnapshot();
  });
});
