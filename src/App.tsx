import { ConfigProvider, App as AntApp, theme as antdTheme } from 'antd';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { Header } from './components/Header/Header';
import { Dashboard } from './pages/Dashboard';

// Consumes ThemeContext to configure Ant Design and the page background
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
          style={{
            minHeight: '100vh',
            background: isDark
              ? '#0c1a2e'
              : 'linear-gradient(to right, #dbeafe, #e0f2fe, #eff6ff)',
            transition: 'background 0.3s ease',
          }}
        >
          <Header />
          <main
            style={{
              maxWidth: 1440,
              margin: '0 auto',
              padding: '28px 24px',
            }}
          >
            <Dashboard />
          </main>
        </div>
      </AntApp>
    </ConfigProvider>
  );
}

export function App(): React.ReactElement {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
