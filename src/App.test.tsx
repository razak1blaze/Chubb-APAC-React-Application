import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import type { PoliciesPageResponse } from '@/app/core/models/policy.model';

afterEach(() => {
  vi.restoreAllMocks();
});

const emptyPageResponse: PoliciesPageResponse = {
  first: 1,
  prev: null,
  next: null,
  last: 1,
  pages: 1,
  items: 0,
  data: [],
};

// Discriminates between paginated (usePolicies) and full-list (usePolicySummary) requests
function mockFetchImplementation(url: RequestInfo | URL): Promise<Response> {
  const body: unknown = String(url).includes('_page=') ? emptyPageResponse : [];
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response);
}

beforeEach(() => {
  vi.spyOn(global, 'fetch').mockImplementation(mockFetchImplementation);
});

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(document.getElementById('app-wrapper')).toBeInTheDocument();
  });

  it('displays the app name in the header', () => {
    render(<App />);
    expect(screen.getByText('Chubb APAC Policy Management')).toBeInTheDocument();
  });

  it('contains a theme toggle switch', () => {
    render(<App />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders the dashboard title', () => {
    render(<App />);
    expect(screen.getByText('Policy Dashboard')).toBeInTheDocument();
  });

  it('renders the search filter input', () => {
    render(<App />);
    expect(
      screen.getByRole('textbox', { name: /free-text search/i }),
    ).toBeInTheDocument();
  });

  it('starts in light theme — switch is unchecked', () => {
    render(<App />);
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('switches to dark theme when toggle is clicked', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('switch'));
    await waitFor(() => {
      const wrapper = document.getElementById('app-wrapper');
      expect(wrapper?.getAttribute('data-theme')).toBe('dark');
    });
  });
});
