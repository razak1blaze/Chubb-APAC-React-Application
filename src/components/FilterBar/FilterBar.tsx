import { Input, Select, DatePicker, Space, Button } from 'antd';
import { SearchOutlined, FilterOutlined, ClearOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import type { RangePickerProps } from 'antd/es/date-picker';
import type { PolicyFilters } from '../../types/policy';
import { POLICY_STATUSES, LINES_OF_BUSINESS, REGIONS, DEFAULT_FILTERS } from '../../types/policy';

interface FilterBarProps {
  filters: PolicyFilters;
  onChange: (updated: PolicyFilters) => void;
}

const { RangePicker } = DatePicker;

const hasActiveFilters = (f: PolicyFilters): boolean =>
  !!(f.status || f.lineOfBusiness || f.region || f.search || f.dateFrom || f.dateTo);

export function FilterBar({ filters, onChange }: FilterBarProps): React.ReactElement {
  const handleClear = (): void => onChange(DEFAULT_FILTERS);

  const handleDateRange: RangePickerProps['onChange'] = (
    dates: [Dayjs | null, Dayjs | null] | null,
  ): void => {
    onChange({
      ...filters,
      dateFrom: dates?.[0]?.format('YYYY-MM-DD') ?? '',
      dateTo: dates?.[1]?.format('YYYY-MM-DD') ?? '',
    });
  };

  return (
    <div
      style={{
        marginBottom: 20,
        padding: '16px 20px',
        background: 'var(--filter-bar-bg, rgba(255,255,255,0.7))',
        borderRadius: 8,
        border: '1px solid rgba(0,0,0,0.06)',
      }}
    >
      <Space wrap size={12}>
        <Input
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          placeholder="Search policy number, name, underwriter…"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          allowClear
          style={{ width: 300 }}
          aria-label="Free-text search"
        />

        <Select
          placeholder="All Statuses"
          value={filters.status || undefined}
          onChange={(v: string | undefined) =>
            onChange({ ...filters, status: (v ?? '') as PolicyFilters['status'] })
          }
          allowClear
          style={{ width: 148 }}
          aria-label="Filter by status"
          options={POLICY_STATUSES.map((s) => ({ value: s, label: s }))}
        />

        <Select
          placeholder="All Lines of Business"
          value={filters.lineOfBusiness || undefined}
          onChange={(v: string | undefined) =>
            onChange({
              ...filters,
              lineOfBusiness: (v ?? '') as PolicyFilters['lineOfBusiness'],
            })
          }
          allowClear
          style={{ width: 178 }}
          aria-label="Filter by line of business"
          options={LINES_OF_BUSINESS.map((l) => ({ value: l, label: l }))}
        />

        <Select
          placeholder="All Regions"
          value={filters.region || undefined}
          onChange={(v: string | undefined) =>
            onChange({ ...filters, region: v ?? '' })
          }
          allowClear
          style={{ width: 160 }}
          aria-label="Filter by region"
          options={REGIONS.map((r) => ({ value: r, label: r }))}
        />

        {/* Date range — UI wired, server-side query wired in next step */}
        <RangePicker
          placeholder={['Effective from', 'Effective to']}
          onChange={handleDateRange}
          style={{ width: 260 }}
          aria-label="Filter by effective date range"
        />

        {hasActiveFilters(filters) && (
          <Button
            icon={<ClearOutlined />}
            onClick={handleClear}
            aria-label="Clear all filters"
          >
            Clear filters
          </Button>
        )}
      </Space>

      {hasActiveFilters(filters) && (
        <div
          style={{ marginTop: 8, fontSize: 12, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}
        >
          <FilterOutlined />
          Filters active — results filtered accordingly
        </div>
      )}
    </div>
  );
}
