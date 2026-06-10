import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from './ThemeContext';

// Helper component to expose theme context values in tests
function ThemeConsumer(): React.ReactElement {
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <span data-testid="theme-value">{theme}</span>
      <button onClick={toggleTheme}>Toggle</button>
    </>
  );
}

describe('ThemeProvider', () => {
  it('provides "light" as the default theme', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
  });

  it('toggles from light to dark on toggle call', async () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: /toggle/i }));
    expect(screen.getByTestId('theme-value')).toHaveTextContent('dark');
  });

  it('toggles from dark back to light', async () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: /toggle/i }));
    await userEvent.click(screen.getByRole('button', { name: /toggle/i }));
    expect(screen.getByTestId('theme-value')).toHaveTextContent('light');
  });

  it('renders children without crashing', () => {
    render(
      <ThemeProvider>
        <p>Child content</p>
      </ThemeProvider>,
    );
    expect(screen.getByText('Child content')).toBeInTheDocument();
  });
});

describe('useTheme outside provider', () => {
  it('throws an error when used outside ThemeProvider', () => {
    const originalConsoleError = console.error;
    console.error = (): void => undefined;

    expect(() => {
      render(<ThemeConsumer />);
    }).toThrow('useTheme must be used within ThemeProvider');

    console.error = originalConsoleError;
  });
});
