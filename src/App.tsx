import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { MainLayout } from '@/components/layout/MainLayout';
import { Dashboard } from '@/components/Dashboard';
import { APICatalog } from '@/components/api-catalog';
import APICatalogDebug from '@/components/api-catalog/APICatalogDebug';
import GridDebugView from '@/components/api-catalog/GridDebugView';
import SimpleCatalogTest from '@/components/api-catalog/SimpleCatalogTest';
import { Governance } from '@/components/governance/Governance';
import { SQLWorkbench } from '@/components/sql/SQLWorkbench';
import { Research } from '@/components/research/Research';
import { CustomDashboard } from '@/components/custom-dashboard';
import { useThemeStore } from '@/store';
import { getTheme } from '@/theme';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

const ErrorFallback: React.FC<{ error: Error; resetErrorBoundary: () => void }> = ({ 
  error, 
  resetErrorBoundary 
}) => {
  return (
    <div 
      style={{
        padding: '20px',
        textAlign: 'center',
        backgroundColor: '#f5f5f5',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <h2 style={{ color: '#d32f2f' }}>Something went wrong</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        {error.message}
      </p>
      <button 
        onClick={resetErrorBoundary}
        style={{
          padding: '10px 20px',
          backgroundColor: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Try again
      </button>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { theme } = useThemeStore();
  const muiTheme = getTheme(theme.mode);

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/api-catalog" element={<APICatalog />} />
            <Route path="/api-catalog-simple" element={<SimpleCatalogTest />} />
            <Route path="/api-catalog-debug" element={<APICatalogDebug />} />
            <Route path="/grid-debug" element={<GridDebugView />} />
            <Route path="/governance" element={<Governance />} />
            <Route path="/sql-workbench" element={<SQLWorkbench />} />
            <Route path="/research" element={<Research />} />
            <Route path="/custom-dashboard" element={<CustomDashboard />} />
          </Routes>
        </MainLayout>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, errorInfo) => {
        console.error('Dashboard Error:', error, errorInfo);
      }}
    >
      <QueryClientProvider client={queryClient}>
        <AppContent />
        {/* React Query Devtools removed - can be added back with separate devtools package */}
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
