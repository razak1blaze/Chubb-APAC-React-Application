export type LineOfBusiness = 'Property' | 'Casualty' | 'A&H' | 'Marine';
export type PolicyStatus = 'Active' | 'Expired' | 'Pending' | 'Cancelled';
export type PolicyCurrency = 'USD' | 'SGD' | 'HKD' | 'AUD' | 'JPY' | 'THB';

export interface Policy {
  id: string;
  policyNumber: string;
  policyholderName: string;
  lineOfBusiness: LineOfBusiness;
  status: PolicyStatus;
  premiumAmount: number;
  currency: PolicyCurrency;
  effectiveDate: string;
  expiryDate: string;
  region: string;
  underwriter: string;
  flaggedForReview: boolean;
}

// json-server v1 paginated response shape
export interface PoliciesPageResponse {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: Policy[];
}

// Filter state shared between FilterBar, Dashboard, and data hooks
export interface PolicyFilters {
  status: PolicyStatus | '';
  lineOfBusiness: LineOfBusiness | '';
  region: string;
  search: string;   // UI-ready — free-text wired in next step
  dateFrom: string; // UI-ready — date range wired in next step
  dateTo: string;
}

export interface PolicySummary {
  countByStatus: Record<PolicyStatus, number>;
  premiumByLOB: Record<LineOfBusiness, number>;
  expiringWithin30Days: number;
}

export const POLICY_STATUSES: PolicyStatus[] = ['Active', 'Expired', 'Pending', 'Cancelled'];
export const LINES_OF_BUSINESS: LineOfBusiness[] = ['Property', 'Casualty', 'A&H', 'Marine'];
export const REGIONS = [
  'Singapore', 'Hong Kong', 'Australia', 'Japan',
  'Thailand', 'Indonesia', 'Malaysia', 'Philippines',
] as const;

export const DEFAULT_FILTERS: PolicyFilters = {
  status: '',
  lineOfBusiness: '',
  region: '',
  search: '',
  dateFrom: '',
  dateTo: '',
};
