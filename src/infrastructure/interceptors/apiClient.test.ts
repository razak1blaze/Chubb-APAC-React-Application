import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiClient } from './apiClient';

afterEach(() => {
  vi.restoreAllMocks();
});

const makeResponse = (body: unknown, ok = true, status = 200): Response =>
  ({
    ok,
    status,
    json: () => Promise.resolve(body),
  }) as Response;

describe('apiClient.get', () => {
  it('returns parsed JSON on a successful response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({ id: '1' }));
    const result = await apiClient.get<{ id: string }>('http://test/api');
    expect(result).toEqual({ id: '1' });
  });

  it('throws a user-facing error on a 404 response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}, false, 404));
    await expect(apiClient.get('http://test/api')).rejects.toThrow(
      'The requested resource was not found.',
    );
  });

  it('throws a user-facing error on a 401 response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}, false, 401));
    await expect(apiClient.get('http://test/api')).rejects.toThrow(
      'You are not authorised to perform this action.',
    );
  });

  it('throws a network error message when fetch rejects', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(apiClient.get('http://test/api')).rejects.toThrow(
      'Unable to connect. Please check your internet connection.',
    );
  });

  it('re-throws AbortError unchanged so callers can detect cancellations', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    vi.spyOn(global, 'fetch').mockRejectedValue(abortError);
    await expect(apiClient.get('http://test/api')).rejects.toThrow(abortError);
  });

  it('passes the AbortSignal to fetch', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}));
    const controller = new AbortController();
    await apiClient.get('http://test/api', controller.signal);
    expect(fetchSpy).toHaveBeenCalledWith('http://test/api', { signal: controller.signal });
  });
});

describe('apiClient.patch', () => {
  it('sends a PATCH request with JSON body', async () => {
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}));
    await apiClient.patch('http://test/api/1', { flag: true });
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://test/api/1',
      expect.objectContaining({
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag: true }),
      }),
    );
  });

  it('throws on a 500 response', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(makeResponse({}, false, 500));
    await expect(apiClient.patch('http://test/api/1', {})).rejects.toThrow(
      'Server error. Please try again later.',
    );
  });
});
