import { FluentProvider, webDarkTheme, webLightTheme } from '@fluentui/react-components';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import AppRoutes from './routes';

// 内部组件，用于访问 ThemeContext
function AppContent() {
  const { isDarkMode } = useTheme();

  return (
    <FluentProvider
      theme={isDarkMode ? webDarkTheme : webLightTheme}
      style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <BrowserRouter>
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
          <AppRoutes />
        </div>
      </BrowserRouter>
    </FluentProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
