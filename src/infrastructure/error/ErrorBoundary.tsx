import { Component, type ReactNode } from 'react';
import { loggingService } from '@/infrastructure/logging/loggingService';
import { STRINGS } from '@/infrastructure/i18n/strings';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

// Catches any unhandled render error from child components and shows a fallback UI
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    loggingService.error('ErrorBoundary caught an unhandled render error', {
      error,
      componentStack: info.componentStack,
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div
            id="root-error-boundary"
            role="alert"
            aria-live="assertive"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '100vh',
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <h2>{STRINGS.errors.rootBoundary}</h2>
            <p>{this.state.message}</p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
