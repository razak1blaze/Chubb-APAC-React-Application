import { useState } from 'react';
import { Typography } from 'antd';
import { SummaryPanel } from '../components/SummaryPanel/SummaryPanel';
import { FilterBar } from '../components/FilterBar/FilterBar';
import { PolicyTable } from '../components/PolicyTable/PolicyTable';
import { usePolicies } from '../hooks/usePolicies';
import { usePolicySummary } from '../hooks/usePolicySummary';
import type { PolicyFilters } from '../types/policy';
import { DEFAULT_FILTERS } from '../types/policy';

const DEFAULT_PAGE_SIZE = 10;

export function Dashboard(): React.ReactElement {
  const [filters, setFilters] = useState<PolicyFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const { policies, total, loading, error, refetch } = usePolicies({
    page,
    pageSize,
    filters,
  });

  const { summary, loading: summaryLoading } = usePolicySummary({
    status: filters.status,
    lineOfBusiness: filters.lineOfBusiness,
    region: filters.region,
  });

  // When filters change, reset to page 1 so results make sense
  const handleFilterChange = (updated: PolicyFilters): void => {
    setFilters(updated);
    setPage(1);
  };

  const handlePageChange = (newPage: number, newPageSize: number): void => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  // Called after a successful bulk action — refreshes both the table and summary
  const handleBulkActionSuccess = (): void => {
    refetch();
  };

  return (
    <div>
      <Typography.Title level={4} style={{ marginBottom: 20, marginTop: 0 }}>
        Policy Dashboard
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
