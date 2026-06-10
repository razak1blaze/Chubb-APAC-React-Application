import { ConfigProvider, App as AntApp, theme as antdTheme } from 'antd';
import { ThemeProvider, useTheme } from '@/shared/contexts/ThemeContext';
import { Header } from '@/shared/components/Header/Header';
import { Dashboard } from '@/features/dashboard/Dashboard';

// Applies Ant Design theme algorithm and page background based on active theme
function AppContent(): React.ReactElement {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: { colorPrimary: '#1d4ed8', borderRadius: 8 },
      }}
    >
      <AntApp>
        <div
          id="app-wrapper"
          className="app-wrapper"
          data-theme={theme}
        >
          <Header />
          <main
            id="app-main"
            className="app-main"
          >
            <Dashboard />
          </main>
        </div>
      </AntApp>
    </ConfigProvider>
  );
}

// Root application component — provides theme context and renders the shell
export function App(): React.ReactElement {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
