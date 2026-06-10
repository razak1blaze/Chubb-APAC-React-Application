import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SummaryPanel } from './SummaryPanel';
import type { PolicySummary } from '@/app/core/models/policy.model';

afterEach(() => {
  vi.restoreAllMocks();
});

const mockSummary: PolicySummary = {
  countByStatus: { Active: 10, Expired: 3, Pending: 5, Cancelled: 2 },
  premiumByLOB: { Property: 500000, Casualty: 200000, 'A&H': 150000, Marine: 80000 },
  expiringWithin30Days: 4,
};

const mockSummaryOne: PolicySummary = {
  countByStatus: { Active: 1, Expired: 0, Pending: 0, Cancelled: 0 },
  premiumByLOB: { Property: 1000, Casualty: 0, 'A&H': 0, Marine: 0 },
  expiringWithin30Days: 1,
};

describe('SummaryPanel', () => {
  it('renders skeleton when loading is true', () => {
    render(<SummaryPanel summary={null} loading />);
    expect(document.querySelectorAll('.ant-skeleton').length).toBeGreaterThan(0);
  });

  it('renders skeleton when summary is null', () => {
    render(<SummaryPanel summary={null} loading={false} />);
    expect(document.querySelectorAll('.ant-skeleton').length).toBeGreaterThan(0);
  });

  it('shows the "Policy Overview" heading', () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    expect(screen.getByText('Policy Overview')).toBeInTheDocument();
  });

  it('displays status counts', () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('displays the expiring within 30 days count', () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('shows "View as Chart" toggle button in cards mode', () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    expect(screen.getByRole('button', { name: /view as chart/i })).toBeInTheDocument();
  });

  it('switches to chart view on toggle click', async () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    expect(screen.getByRole('button', { name: /view as cards/i })).toBeInTheDocument();
  });

  it('shows "View as Cards" button in chart mode', async () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    expect(screen.getByRole('button', { name: /view as cards/i })).toBeInTheDocument();
  });

  it('displays expiring strip text in chart mode', async () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('uses singular "policy expires" when count is 1', async () => {
    render(<SummaryPanel summary={mockSummaryOne} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    expect(screen.getByText(/policy expires/i)).toBeInTheDocument();
  });

  it('toggles back to cards view', async () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    await userEvent.click(screen.getByRole('button', { name: /view as cards/i }));
    expect(screen.getByRole('button', { name: /view as chart/i })).toBeInTheDocument();
  });

  it('re-displays status counts after returning to cards', async () => {
    render(<SummaryPanel summary={mockSummary} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /view as chart/i }));
    await userEvent.click(screen.getByRole('button', { name: /view as cards/i }));
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('matches snapshot', () => {
    const { asFragment } = render(<SummaryPanel summary={mockSummary} loading={false} />);
    expect(asFragment()).toMatchSnapshot();
  });
});
