import { Input, Select, DatePicker, Space, Button } from 'antd';
import { SearchOutlined, FilterOutlined, ClearOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import type { RangePickerProps } from 'antd/es/date-picker';
import type { PolicyFilters } from '@/app/core/models/policy.model';
import { POLICY_STATUSES, LINES_OF_BUSINESS, REGIONS, DEFAULT_FILTERS } from '@/app/core/models/policy.model';
import { STRINGS } from '@/infrastructure/i18n/strings';
import './FilterBar.scss';

export interface FilterBarProps {
  filters: PolicyFilters;
  onChange: (updated: PolicyFilters) => void;
}

const { RangePicker } = DatePicker;

// Returns true if any filter field has a non-empty value
const hasActiveFilters = (f: PolicyFilters): boolean =>
  !!(f.status || f.lineOfBusiness || f.region || f.search || f.dateFrom || f.dateTo);

// Renders search, status, LOB, region, and date-range filters with a clear-all option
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

  const active = hasActiveFilters(filters);

  return (
    <div
      id="filter-bar"
      className="filter-bar"
      role="search"
      aria-label={STRINGS.common.filter}
    >
      <Space wrap size={12}>
        <Input
          id="filter-search-input"
          prefix={<SearchOutlined aria-hidden="true" />}
          placeholder={STRINGS.filterBar.searchPlaceholder}
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          allowClear
          style={{ width: 300 }}
          aria-label={STRINGS.filterBar.searchAria}
        />

        <Select
          id="filter-status-select"
          placeholder={STRINGS.filterBar.allStatuses}
          value={filters.status || undefined}
          onChange={(v: string | undefined) =>
            onChange({ ...filters, status: (v ?? '') as PolicyFilters['status'] })
          }
          allowClear
          style={{ width: 148 }}
          aria-label={STRINGS.filterBar.statusAria}
          options={POLICY_STATUSES.map((s) => ({ value: s, label: s }))}
        />

        <Select
          id="filter-lob-select"
          placeholder={STRINGS.filterBar.allLinesOfBusiness}
          value={filters.lineOfBusiness || undefined}
          onChange={(v: string | undefined) =>
            onChange({
              ...filters,
              lineOfBusiness: (v ?? '') as PolicyFilters['lineOfBusiness'],
            })
          }
          allowClear
          style={{ width: 178 }}
          aria-label={STRINGS.filterBar.lobAria}
          options={LINES_OF_BUSINESS.map((l) => ({ value: l, label: l }))}
        />

        <Select
          id="filter-region-select"
          placeholder={STRINGS.filterBar.allRegions}
          value={filters.region || undefined}
          onChange={(v: string | undefined) =>
            onChange({ ...filters, region: v ?? '' })
          }
          allowClear
          style={{ width: 160 }}
          aria-label={STRINGS.filterBar.regionAria}
          options={REGIONS.map((r) => ({ value: r, label: r }))}
        />

        <RangePicker
          id="filter-date-range"
          placeholder={[STRINGS.filterBar.effectiveFrom, STRINGS.filterBar.effectiveTo]}
          onChange={handleDateRange}
          style={{ width: 260 }}
          aria-label={STRINGS.filterBar.dateRangeAria}
        />

        {active && (
          <Button
            id="filter-clear-btn"
            icon={<ClearOutlined aria-hidden="true" />}
            onClick={handleClear}
            aria-label={STRINGS.filterBar.clearFiltersAria}
          >
            {STRINGS.filterBar.clearFilters}
          </Button>
        )}
      </Space>

      {active && (
        <div
          id="filter-active-hint"
          className="filter-bar__active-hint"
          aria-live="polite"
        >
          <FilterOutlined aria-hidden="true" />
          {STRINGS.filterBar.filtersActive}
        </div>
      )}
    </div>
  );
}
