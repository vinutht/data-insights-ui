/**
 * Application configuration settings
 */

export const APP_CONFIG = {
  // Application metadata
  name: 'Data Insights Dashboard',
  version: '1.0.0',
  description: 'Interactive dashboard for data insights analysis',

  // API endpoints
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
    timeout: 30000,
    retries: 3,
  },

  // Default dashboard settings
  dashboard: {
    defaultGridCols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
    defaultGridRows: 6,
    gridMargin: [10, 10] as [number, number],
    gridPadding: [10, 10] as [number, number],
    minPortletWidth: 300,
    minPortletHeight: 200,
    maxInsightsToLoad: 50,
    autoRefreshInterval: 300000, // 5 minutes
  },

  // Chart configuration
  charts: {
    defaultColors: [
      '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
      '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'
    ],
    animation: {
      duration: 300,
      easing: 'ease-in-out',
    },
    responsive: true,
    maintainAspectRatio: false,
  },

  // Data loading settings
  data: {
    supportedFormats: ['.csv', '.json'],
    maxFileSize: 50 * 1024 * 1024, // 50MB
    sampleRowsToShow: 5,
    defaultQueryTimeout: 30000,
  },

  // UI settings
  ui: {
    theme: {
      defaultMode: 'light' as 'light' | 'dark',
      borderRadius: 8,
      spacing: 8,
    },
    layout: {
      sidebarWidth: 280,
      headerHeight: 64,
      footerHeight: 40,
    },
    animations: {
      enabled: true,
      duration: 200,
    },
  },

  // Storage keys for persistence
  storage: {
    theme: 'dashboard-theme',
    layout: 'dashboard-layout',
    preferences: 'dashboard-preferences',
    datasets: 'dashboard-datasets',
  },

  // Development settings
  dev: {
    enableMockData: import.meta.env.VITE_ENABLE_MOCK_DATA === 'true',
    debugMode: import.meta.env.VITE_DEBUG_MODE === 'true',
    logLevel: import.meta.env.VITE_LOG_LEVEL || 'info',
  },

  // Query defaults
  query: {
    defaultLimit: 1000,
    maxResults: 10000,
    cacheTime: 5 * 60 * 1000, // 5 minutes
    staleTime: 2 * 60 * 1000, // 2 minutes
  },

  // File paths (relative to backend)
  paths: {
    input: 'input',
    output: 'output',
    charts: 'output/charts',
    reports: 'output/reports',
    insightTuples: 'output',
  },

  // Feature flags
  features: {
    enableQueryEditor: true,
    enableDataUpload: true,
    enableExport: true,
    enableFullscreen: true,
    enableGridLayout: true,
    enableThemeToggle: true,
    enableAutoRefresh: true,
  },

  // Error handling
  errors: {
    maxRetries: 3,
    retryDelay: 1000,
    showErrorDetails: import.meta.env.VITE_SHOW_ERROR_DETAILS === 'true',
  },

  // Notifications
  notifications: {
    duration: 5000,
    maxVisible: 3,
    position: 'top-right' as const,
  },
} as const;

// Type for the configuration
export type AppConfig = typeof APP_CONFIG;

// Environment variable validation
export const validateEnvironment = () => {
  const requiredEnvVars = [];
  
  // Check for required environment variables
  const missingVars = requiredEnvVars.filter(
    varName => !import.meta.env[varName]
  );

  if (missingVars.length > 0) {
    console.warn('Missing environment variables:', missingVars);
  }

  return {
    isValid: missingVars.length === 0,
    missingVars,
  };
};

// Helper functions for configuration
export const isDevelopment = () => import.meta.env.DEV;
export const isProduction = () => import.meta.env.PROD;
export const isMockDataEnabled = () => APP_CONFIG.dev.enableMockData;
export const isDebugMode = () => APP_CONFIG.dev.debugMode;

export default APP_CONFIG;
