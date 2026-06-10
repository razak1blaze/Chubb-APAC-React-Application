import { Switch } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { useTheme } from '@/shared/contexts/ThemeContext';
import { STRINGS } from '@/infrastructure/i18n/strings';
import './Header.scss';

// Sticky brand header containing the app name and light/dark theme toggle
export function Header(): React.ReactElement {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header id="app-header" className="header" role="banner">
      <div className="header__spacer" aria-hidden="true" />

      <span className="header__title" id="app-header-title">
        {STRINGS.header.appName}
      </span>

      <div className="header__controls" id="header-theme-controls">
        <SunOutlined
          className={isDark ? 'header__icon--sun header__icon--sun--dim' : 'header__icon--sun'}
          aria-hidden="true"
        />
        <Switch
          id="theme-toggle"
          checked={isDark}
          onChange={toggleTheme}
          size="small"
          aria-label={isDark ? STRINGS.header.switchToLight : STRINGS.header.switchToDark}
          aria-checked={isDark}
        />
        <MoonOutlined
          className={isDark ? 'header__icon--moon header__icon--moon--bright' : 'header__icon--moon'}
          aria-hidden="true"
        />
      </div>
    </header>
  );
}
