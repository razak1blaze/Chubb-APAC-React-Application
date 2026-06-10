import { apiClient } from '@/infrastructure/interceptors/apiClient';
import type {
  Policy,
  PoliciesPageResponse,
  PolicyFilters,
} from '@/app/core/models/policy.model';

const BASE_URL = 'http://localhost:3001';

type SummaryFilters = Pick<PolicyFilters, 'status' | 'lineOfBusiness' | 'region'>;
type PageFilters   = Pick<PolicyFilters, 'status' | 'lineOfBusiness' | 'region' | 'search'>;

// Builds base filter params shared by both paginated and summary requests
function buildBaseParams(filters: SummaryFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.lineOfBusiness) params.set('lineOfBusiness', filters.lineOfBusiness);
  if (filters.region) params.set('region', filters.region);
  return params;
}

// Fetches a single page of policies with optional server-side filters and field-specific search
export async function fetchPoliciesPage(
  page: number,
  pageSize: number,
  filters: PageFilters,
  signal?: AbortSignal,
): Promise<PoliciesPageResponse> {
  const params = buildBaseParams(filters);
  // json-server v1 _where with OR: searches only policyNumber, policyholderName, underwriter
  if (filters.search) {
    params.set(
      '_where',
      JSON.stringify({
        or: [
          { policyNumber:      { contains: filters.search } },
          { policyholderName:  { contains: filters.search } },
          { underwriter:       { contains: filters.search } },
        ],
      }),
    );
  }
  params.set('_page', String(page));
  params.set('_per_page', String(pageSize));
  return apiClient.get<PoliciesPageResponse>(`${BASE_URL}/policies?${params.toString()}`, signal);
}

// Fetches all matching policies (no pagination) for summary stat computation
export async function fetchAllPolicies(
  filters: SummaryFilters,
  signal?: AbortSignal,
): Promise<Policy[]> {
  const params = buildBaseParams(filters);
  const query = params.toString();
  return apiClient.get<Policy[]>(`${BASE_URL}/policies${query ? `?${query}` : ''}`, signal);
}

// Marks a single policy as flagged for review via PATCH
export async function flagPolicyForReview(id: string): Promise<void> {
  await apiClient.patch<void>(`${BASE_URL}/policies/${id}`, { flaggedForReview: true });
}
