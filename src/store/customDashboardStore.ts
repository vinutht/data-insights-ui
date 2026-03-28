import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import type {
  CustomDashboardStore,
  CustomDashboardState,
  CustomDashboardFilters,
  TuplePack,
  CustomTuple,
  TupleExecutionResult,
  DatasetSpec,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const defaultFilters: CustomDashboardFilters = {
  tags: [],
  searchQuery: '',
};

const initialState: CustomDashboardState = {
  // Data
  packs: [],
  selectedPack: null,
  tuples: [],
  datasets: [],
  executionResults: [],

  // UI state
  isLoading: false,
  error: null,
  activeTab: 'packs',
  filters: defaultFilters,

  // View preferences
  viewMode: 'grid',
  sortBy: 'updated_at',
  sortOrder: 'desc',
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useCustomDashboardStore = create<CustomDashboardStore>()(
  persist(
    immer((set) => ({
      ...initialState,

      // -------------------------------------------------------------------
      // Pack actions
      // -------------------------------------------------------------------

      setPacks: (packs: TuplePack[]) =>
        set((state) => {
          state.packs = packs;
        }),

      setSelectedPack: (pack: TuplePack | null) =>
        set((state) => {
          state.selectedPack = pack;
          // Clear tuples and datasets when switching packs
          if (pack === null) {
            state.tuples = [];
            state.datasets = [];
          }
        }),

      addPack: (pack: TuplePack) =>
        set((state) => {
          state.packs.unshift(pack);
        }),

      updatePack: (packId: string, updates: Partial<TuplePack>) =>
        set((state) => {
          const idx = state.packs.findIndex((p) => p.pack_id === packId);
          if (idx !== -1) {
            Object.assign(state.packs[idx]!, updates);
          }
          if (state.selectedPack?.pack_id === packId) {
            Object.assign(state.selectedPack!, updates);
          }
        }),

      removePack: (packId: string) =>
        set((state) => {
          state.packs = state.packs.filter((p) => p.pack_id !== packId);
          if (state.selectedPack?.pack_id === packId) {
            state.selectedPack = null;
            state.tuples = [];
          }
        }),

      // -------------------------------------------------------------------
      // Tuple actions
      // -------------------------------------------------------------------

      setTuples: (tuples: CustomTuple[]) =>
        set((state) => {
          state.tuples = tuples;
        }),

      addTuple: (tuple: CustomTuple) =>
        set((state) => {
          state.tuples.push(tuple);
        }),

      updateTuple: (tupleId: string, updates: Partial<CustomTuple>) =>
        set((state) => {
          const idx = state.tuples.findIndex(
            (t) => t.tuple_id === tupleId,
          );
          if (idx !== -1) {
            Object.assign(state.tuples[idx]!, updates);
          }
        }),

      removeTuple: (tupleId: string) =>
        set((state) => {
          state.tuples = state.tuples.filter(
            (t) => t.tuple_id !== tupleId,
          );
        }),

      // -------------------------------------------------------------------
      // Dataset actions
      // -------------------------------------------------------------------

      setDatasets: (datasets: DatasetSpec[]) =>
        set((state) => {
          state.datasets = datasets;
        }),

      addDataset: (dataset: DatasetSpec) =>
        set((state) => {
          state.datasets.push(dataset);
        }),

      updateDatasetInStore: (datasetId: string, updates: Partial<DatasetSpec>) =>
        set((state) => {
          const idx = state.datasets.findIndex(
            (d) => d.dataset_id === datasetId,
          );
          if (idx !== -1) {
            Object.assign(state.datasets[idx]!, updates);
          }
        }),

      removeDataset: (datasetId: string) =>
        set((state) => {
          state.datasets = state.datasets.filter(
            (d) => d.dataset_id !== datasetId,
          );
        }),

      // -------------------------------------------------------------------
      // Execution actions
      // -------------------------------------------------------------------

      setExecutionResults: (results: TupleExecutionResult[]) =>
        set((state) => {
          state.executionResults = results;
          state.activeTab = 'execute'; // Switch to results view
        }),

      clearExecutionResults: () =>
        set((state) => {
          state.executionResults = [];
        }),

      // -------------------------------------------------------------------
      // UI actions
      // -------------------------------------------------------------------

      setActiveTab: (tab) =>
        set((state) => {
          state.activeTab = tab;
        }),

      setFilters: (filters) =>
        set((state) => {
          state.filters = { ...state.filters, ...filters };
        }),

      clearFilters: () =>
        set((state) => {
          state.filters = defaultFilters;
        }),

      setViewMode: (mode) =>
        set((state) => {
          state.viewMode = mode;
        }),

      setSortBy: (sortBy, sortOrder) =>
        set((state) => {
          state.sortBy = sortBy as CustomDashboardState['sortBy'];
          state.sortOrder = sortOrder;
        }),

      // -------------------------------------------------------------------
      // State management
      // -------------------------------------------------------------------

      setLoading: (loading: boolean) =>
        set((state) => {
          state.isLoading = loading;
        }),

      setError: (error: string | null) =>
        set((state) => {
          state.error = error;
        }),

      clearError: () =>
        set((state) => {
          state.error = null;
        }),

      reset: () =>
        set((state) => {
          Object.assign(state, initialState);
        }),
    })),
    {
      name: 'custom-dashboard-store',
      partialize: (state) => ({
        viewMode: state.viewMode,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        filters: state.filters,
      }),
    },
  ),
);
