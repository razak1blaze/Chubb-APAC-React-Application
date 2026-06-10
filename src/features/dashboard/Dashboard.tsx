import { useState, useMemo } from 'react';
import { Typography } from 'antd';
import { SummaryPanel } from '@/features/dashboard/components/SummaryPanel/SummaryPanel';
import { FilterBar } from '@/features/dashboard/components/FilterBar/FilterBar';
import { PolicyTable } from '@/features/dashboard/components/PolicyTable/PolicyTable';
import { usePolicies } from '@/features/dashboard/hooks/usePolicies';
import { usePolicySummary } from '@/features/dashboard/hooks/usePolicySummary';
import { useDebounce } from '@/shared/hooks/useDebounce';
import type { PolicyFilters } from '@/app/core/models/policy.model';
import { DEFAULT_FILTERS } from '@/app/core/models/policy.model';
import { STRINGS } from '@/infrastructure/i18n/strings';

const DEFAULT_PAGE_SIZE = 10;

// Dashboard page — composes summary stats, filter controls, and the policy table
export function Dashboard(): React.ReactElement {
  const [filters, setFilters] = useState<PolicyFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  // Debounce search so the API is not called on every keystroke (300ms per optimization rules)
  const debouncedSearch = useDebounce(filters.search, 300);

  // Stable object passed to usePolicies — only changes when filter values actually change
  const apiFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch],
  );

  const { policies, total, loading, error, refetch } = usePolicies({
    page,
    pageSize,
    filters: apiFilters,
  });

  const { summary, loading: summaryLoading } = usePolicySummary({
    status: filters.status,
    lineOfBusiness: filters.lineOfBusiness,
    region: filters.region,
  });

  // Resets to page 1 when filters change so results are always consistent
  const handleFilterChange = (updated: PolicyFilters): void => {
    setFilters(updated);
    setPage(1);
  };

  const handlePageChange = (newPage: number, newPageSize: number): void => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  // Refreshes table data after a successful bulk action
  const handleBulkActionSuccess = (): void => {
    refetch();
  };

  return (
    <div id="dashboard">
      <Typography.Title
        id="dashboard-title"
        level={4}
        style={{ marginBottom: 20, marginTop: 0 }}
      >
        {STRINGS.dashboard.title}
      </Typography.Title>

      <SummaryPanel summary={summary} loading={summaryLoading} />

      <FilterBar filters={filters} onChange={handleFilterChange} />

      <PolicyTable
        policies={policies}
        total={total}
        loading={loading}
        error={error}
        page={page}
        pageSize={pageSize}
        onPageChange={handlePageChange}
        onFlagSuccess={handleBulkActionSuccess}
      />
    </div>
  );
}
