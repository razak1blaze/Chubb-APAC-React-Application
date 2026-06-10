import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';

afterEach(() => {
  vi.restoreAllMocks();
});

// Suppresses expected console.error output from ErrorBoundary in tests
const suppressConsoleError = (): void => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
};

// Component that throws on render for testing the boundary
function BrokenComponent(): React.ReactElement {
  throw new Error('Test render crash');
}

describe('ErrorBoundary', () => {
  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('renders the default fallback UI when a child throws', () => {
    suppressConsoleError();
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('displays the thrown error message in the fallback', () => {
    suppressConsoleError();
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Test render crash')).toBeInTheDocument();
  });

  it('renders a custom fallback when provided', () => {
    suppressConsoleError();
    render(
      <ErrorBoundary fallback={<div>Custom fallback</div>}>
        <BrokenComponent />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Custom fallback')).toBeInTheDocument();
  });

  it('the default fallback has id="root-error-boundary"', () => {
    suppressConsoleError();
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );
    expect(document.getElementById('root-error-boundary')).toBeInTheDocument();
  });
});
