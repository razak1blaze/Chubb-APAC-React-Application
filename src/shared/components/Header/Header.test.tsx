import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/shared/contexts/ThemeContext';
import { Header } from './Header';

afterEach(() => {
  vi.restoreAllMocks();
});

// Wraps Header in ThemeProvider since it consumes useTheme
function renderHeader(): ReturnType<typeof render> {
  return render(
    <ThemeProvider>
      <Header />
    </ThemeProvider>,
  );
}

describe('Header', () => {
  it('renders without crashing', () => {
    renderHeader();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('displays the app name', () => {
    renderHeader();
    expect(screen.getByText('Chubb APAC Policy Management')).toBeInTheDocument();
  });

  it('contains a theme toggle switch', () => {
    renderHeader();
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('toggle is unchecked in light mode', () => {
    renderHeader();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('has aria-label "Switch to dark theme" in light mode', () => {
    renderHeader();
    expect(screen.getByRole('switch')).toHaveAttribute('aria-label', 'Switch to dark theme');
  });

  it('has aria-label "Switch to light theme" in dark mode', async () => {
    renderHeader();
    await userEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toHaveAttribute('aria-label', 'Switch to light theme');
  });

  it('toggle becomes checked after clicking', async () => {
    renderHeader();
    await userEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('matches snapshot', () => {
    const { asFragment } = renderHeader();
    expect(asFragment()).toMatchSnapshot();
  });
});
