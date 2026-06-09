import { Switch } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { useTheme } from '../../contexts/ThemeContext';

// Dark navy brand header — background is fixed regardless of light/dark theme
const HEADER_BG = '#0a2751';

export function Header(): React.ReactElement {
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === 'dark';

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        height: 64,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        background: HEADER_BG,
        boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
      }}
    >
      {/* Left spacer keeps the title truly centered */}
      <div style={{ flex: 1 }} />

      <span
        style={{
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '0.02em',
          color: '#ffffff',
          whiteSpace: 'nowrap',
        }}
      >
        Chubb APAC Policy Management
      </span>

      {/* Right — theme toggle */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <SunOutlined style={{ fontSize: 15, color: isDark ? '#6b7280' : '#fbbf24' }} />
        <Switch
          checked={isDark}
          onChange={toggleTheme}
          size="small"
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        />
        <MoonOutlined style={{ fontSize: 15, color: isDark ? '#a5b4fc' : '#94a3b8' }} />
      </div>
    </header>
  );
}
