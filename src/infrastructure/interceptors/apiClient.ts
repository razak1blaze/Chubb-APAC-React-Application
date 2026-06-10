import { loggingService } from '@/infrastructure/logging/loggingService';
import { STRINGS } from '@/infrastructure/i18n/strings';

// Maps HTTP status codes to user-facing error messages
function getErrorMessage(status: number): string {
  const messages: Record<number, string> = {
    400: STRINGS.errors.badRequest,
    401: STRINGS.errors.unauthorized,
    403: STRINGS.errors.unauthorized,
    404: STRINGS.errors.notFound,
    500: STRINGS.errors.serverError,
    502: STRINGS.errors.serverError,
    503: STRINGS.errors.serverError,
  };
  return messages[status] ?? STRINGS.errors.generic;
}

// Core HTTP request function — all API calls funnel through here
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, options);
  } catch (err: unknown) {
    // Re-throw AbortError as-is so callers can detect intentional cancellations
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    loggingService.error('Network error — could not reach server', { url });
    throw new Error(STRINGS.errors.networkError);
  }

  if (!response.ok) {
    const message = getErrorMessage(response.status);
    loggingService.error(`HTTP ${response.status} on ${url}`, {
      status: response.status,
      url,
    });
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

// Single HTTP client used by all service functions
export const apiClient = {
  get<T>(url: string, signal?: AbortSignal): Promise<T> {
    return request<T>(url, signal ? { signal } : undefined);
  },

  patch<T>(url: string, body: unknown): Promise<T> {
    return request<T>(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  },
};
