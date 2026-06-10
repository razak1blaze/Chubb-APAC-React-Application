import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterBar } from './FilterBar';
import type { PolicyFilters } from '@/app/core/models/policy.model';
import { DEFAULT_FILTERS } from '@/app/core/models/policy.model';

afterEach(() => {
  vi.restoreAllMocks();
});

const filtersWithStatus: PolicyFilters = { ...DEFAULT_FILTERS, status: 'Active' };
const filtersWithSearch: PolicyFilters = { ...DEFAULT_FILTERS, search: 'POL-001' };

describe('FilterBar', () => {
  it('renders without crashing', () => {
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(document.getElementById('filter-bar')).toBeInTheDocument();
  });

  it('shows the search input placeholder', () => {
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(
      screen.getByPlaceholderText('Search policy number, name, underwriter…'),
    ).toBeInTheDocument();
  });

  it('search input has correct aria-label', () => {
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.getByLabelText('Free-text search')).toBeInTheDocument();
  });

  it('does not show the clear button when filters are default', () => {
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /clear all filters/i })).not.toBeInTheDocument();
  });

  it('shows the clear button when status filter is active', () => {
    render(<FilterBar filters={filtersWithStatus} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: /clear all filters/i })).toBeInTheDocument();
  });

  it('shows the clear button when search filter is active', () => {
    render(<FilterBar filters={filtersWithSearch} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: /clear all filters/i })).toBeInTheDocument();
  });

  it('shows the "Filters active" indicator when filters are set', () => {
    render(<FilterBar filters={filtersWithStatus} onChange={vi.fn()} />);
    expect(screen.getByText(/Filters active/i)).toBeInTheDocument();
  });

  it('does not show the indicator when no filters are active', () => {
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(screen.queryByText(/Filters active/i)).not.toBeInTheDocument();
  });

  it('calls onChange with DEFAULT_FILTERS when clear button is clicked', async () => {
    const onChange = vi.fn();
    render(<FilterBar filters={filtersWithStatus} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /clear all filters/i }));
    expect(onChange).toHaveBeenCalledWith(DEFAULT_FILTERS);
  });

  it('reflects the current search value in the input', () => {
    render(<FilterBar filters={filtersWithSearch} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('POL-001')).toBeInTheDocument();
  });

  it('calls onChange with updated search value on typing', async () => {
    const onChange = vi.fn();
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Free-text search'), 'POL');
    expect(onChange).toHaveBeenCalled();
  });

  it('passes the updated search value to onChange', async () => {
    const onChange = vi.fn();
    render(<FilterBar filters={DEFAULT_FILTERS} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Free-text search'), 'A');
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1] as [PolicyFilters];
    expect(lastCall[0].search).toBe('A');
  });

  it('matches snapshot', () => {
    const { asFragment } = render(<FilterBar filters={DEFAULT_FILTERS} onChange={vi.fn()} />);
    expect(asFragment()).toMatchSnapshot();
  });
});
