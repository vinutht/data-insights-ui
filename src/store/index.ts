import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { 
  DashboardState, 
  InsightTuple, 
  DashboardLayout, 
  GridLayout, 
  UserPreferences,
  ThemeConfig,
  UploadResponse 
} from '@/types';

interface DashboardStore extends DashboardState {
  // Actions for insight tuples
  setInsightTuples: (tuples: InsightTuple[]) => void;
  addInsightTuple: (tuple: InsightTuple) => void;
  removeInsightTuple: (id: number) => void;
  updateInsightTuple: (id: number, updates: Partial<InsightTuple>) => void;
  
  // Actions for datasets
  setSelectedDataset: (datasetId: string | null) => void;
  
  // Actions for layouts
  setCurrentLayout: (layoutId: string | null) => void;
  addLayout: (layout: DashboardLayout) => void;
  updateLayout: (layoutId: string, updates: Partial<DashboardLayout>) => void;
  removeLayout: (layoutId: string) => void;
  updateGridLayout: (breakpoint: string, layouts: GridLayout[]) => void;
  
  // Actions for uploads
  setUploadedData: (uploadResponse: UploadResponse) => void;
  clearUploadedData: () => void;
  setIsUploading: (isUploading: boolean) => void;
  
  // Actions for loading and error states
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Actions for clearing data
  clearData: () => void;
}

interface ThemeStore {
  theme: ThemeConfig;
  setTheme: (theme: ThemeConfig) => void;
  toggleThemeMode: () => void;
}

interface PreferencesStore {
  preferences: UserPreferences;
  setPreferences: (preferences: UserPreferences) => void;
  updatePreference: <K extends keyof UserPreferences>(
    key: K, 
    value: UserPreferences[K]
  ) => void;
}

const defaultTheme: ThemeConfig = {
  mode: 'light',
  primaryColor: '#1976d2',
  secondaryColor: '#dc004e',
  borderRadius: 8,
  spacing: 8,
};

const defaultPreferences: UserPreferences = {
  theme: defaultTheme,
  defaultChartTypes: {
    numeric: 'bar',
    categorical: 'pie',
    time_series: 'line',
    distribution: 'histogram',
  },
  gridSettings: {
    compactType: 'vertical',
    margin: [16, 16],
    rowHeight: 150,
  },
  autoRefreshInterval: 300, // 5 minutes
  enableAnimations: true,
};

export const useDashboardStore = create<DashboardStore>()(
  immer((set, get) => ({
    selectedDataset: null,
    currentLayout: null,
    insightTuples: [],
    layouts: [],
    isLoading: false,
    error: null,
    uploadedDatasets: [],
    currentUpload: null,
    isUploading: false,

    setInsightTuples: (tuples) => set((state) => {
      state.insightTuples = tuples;
    }),

    addInsightTuple: (tuple) => set((state) => {
      state.insightTuples.push(tuple);
    }),

    removeInsightTuple: (id) => set((state) => {
      state.insightTuples = state.insightTuples.filter(tuple => tuple.id !== id);
    }),

    updateInsightTuple: (id, updates) => set((state) => {
      const index = state.insightTuples.findIndex(tuple => tuple.id === id);
      if (index !== -1 && state.insightTuples[index]) {
        const tuple = state.insightTuples[index];
        Object.keys(updates).forEach(key => {
          if (key in updates) {
            (tuple as any)[key] = (updates as any)[key];
          }
        });
      }
    }),

    setSelectedDataset: (datasetId) => set((state) => {
      state.selectedDataset = datasetId;
    }),

    setCurrentLayout: (layoutId) => set((state) => {
      state.currentLayout = layoutId;
    }),

    addLayout: (layout) => set((state) => {
      state.layouts.push(layout);
    }),

    updateLayout: (layoutId, updates) => set((state) => {
      const index = state.layouts.findIndex(layout => layout.id === layoutId);
      if (index !== -1 && state.layouts[index]) {
        const layout = state.layouts[index];
        Object.keys(updates).forEach(key => {
          if (key in updates) {
            (layout as any)[key] = (updates as any)[key];
          }
        });
      }
    }),

    removeLayout: (layoutId) => set((state) => {
      state.layouts = state.layouts.filter(layout => layout.id !== layoutId);
      if (state.currentLayout === layoutId) {
        state.currentLayout = null;
      }
    }),

    updateGridLayout: (breakpoint, layouts) => set((state) => {
      if (state.currentLayout) {
        const layoutIndex = state.layouts.findIndex(l => l.id === state.currentLayout);
        if (layoutIndex !== -1 && state.layouts[layoutIndex]) {
          state.layouts[layoutIndex].layouts[breakpoint] = layouts;
          state.layouts[layoutIndex].updated_at = new Date().toISOString();
        }
      }
    }),

    setUploadedData: (uploadResponse) => set((state) => {
      state.uploadedDatasets.push(uploadResponse);
      state.currentUpload = uploadResponse;
      state.insightTuples = uploadResponse.insights;
    }),

    clearUploadedData: () => set((state) => {
      state.currentUpload = null;
      state.insightTuples = [];
    }),

    setIsUploading: (isUploading) => set((state) => {
      state.isUploading = isUploading;
    }),

    setLoading: (loading) => set((state) => {
      state.isLoading = loading;
    }),

    setError: (error) => set((state) => {
      state.error = error;
    }),

    clearData: () => set((state) => {
      state.selectedDataset = null;
      state.currentLayout = null;
      state.insightTuples = [];
      state.isLoading = false;
      state.error = null;
      state.currentUpload = null;
    }),
  }))
);

export const useThemeStore = create<ThemeStore>()(
  persist(
    immer((set) => ({
      theme: defaultTheme,

      setTheme: (theme) => set((state) => {
        state.theme = theme;
      }),

      toggleThemeMode: () => set((state) => {
        state.theme.mode = state.theme.mode === 'light' ? 'dark' : 'light';
      }),
    })),
    {
      name: 'dashboard-theme',
    }
  )
);

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    immer((set) => ({
      preferences: defaultPreferences,

      setPreferences: (preferences) => set((state) => {
        state.preferences = preferences;
      }),

      updatePreference: (key, value) => set((state) => {
        state.preferences[key] = value;
      }),
    })),
    {
      name: 'dashboard-preferences',
    }
  )
);
