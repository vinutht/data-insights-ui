import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import type { 
  APICatalogStore, 
  APICatalogState, 
  API, 
  APIDetails, 
  APIFilters, 
  CatalogStatistics,
  Pagination 
} from '@/types/apiCatalog';

const defaultFilters: APIFilters = {
  tags: [],
  httpMethods: [],
};

const defaultPagination: Pagination = {
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
};

const initialState: APICatalogState = {
  apis: [],
  selectedAPI: null,
  searchQuery: '',
  filters: defaultFilters,
  pagination: defaultPagination,
  statistics: null,
  isLoading: false,
  error: null,
  
  // View preferences
  viewMode: 'grid',
  pageSize: 20,
  sortBy: 'updated_at',
  sortOrder: 'desc',
};

export const useAPICatalogStore = create<APICatalogStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      // API data actions
      setAPIs: (apis: API[]) => set((state) => {
        state.apis = apis;
      }),

      setSelectedAPI: (api: APIDetails | null) => set((state) => {
        state.selectedAPI = api;
      }),

      updateAPI: (apiId: string, updates: Partial<API>) => set((state) => {
        const index = state.apis.findIndex(api => api.id === apiId);
        if (index !== -1 && state.apis[index]) {
          const api = state.apis[index];
          Object.keys(updates).forEach(key => {
            if (key in updates) {
              (api as any)[key] = (updates as any)[key];
            }
          });
        }
      }),

      removeAPI: (apiId: string) => set((state) => {
        state.apis = state.apis.filter(api => api.id !== apiId);
        if (state.selectedAPI?.id === apiId) {
          state.selectedAPI = null;
        }
      }),

      // Search and filter actions
      setSearchQuery: (query: string) => set((state) => {
        state.searchQuery = query;
        // Reset to first page when searching
        state.pagination.page = 1;
      }),

      setFilters: (filters: APIFilters) => set((state) => {
        state.filters = { ...state.filters, ...filters };
        // Reset to first page when filtering
        state.pagination.page = 1;
      }),

      clearFilters: () => set((state) => {
        state.filters = defaultFilters;
        state.searchQuery = '';
        state.pagination.page = 1;
      }),

      // Pagination actions
      setPagination: (pagination: Partial<Pagination>) => set((state) => {
        state.pagination = { ...state.pagination, ...pagination };
      }),

      setPage: (page: number) => set((state) => {
        state.pagination.page = page;
      }),

      setPageSize: (pageSize: number) => set((state) => {
        state.pageSize = pageSize;
        state.pagination.pageSize = pageSize;
        // Reset to first page when changing page size
        state.pagination.page = 1;
      }),

      // Statistics actions
      setStatistics: (statistics: CatalogStatistics) => set((state) => {
        state.statistics = statistics;
      }),

      // View actions
      setViewMode: (viewMode: 'grid' | 'list') => set((state) => {
        state.viewMode = viewMode;
      }),

      setSortBy: (sortBy: string, sortOrder: 'asc' | 'desc') => set((state) => {
        state.sortBy = sortBy as any;
        state.sortOrder = sortOrder;
      }),

      // State management
      setLoading: (loading: boolean) => set((state) => {
        state.isLoading = loading;
      }),

      setError: (error: string | null) => set((state) => {
        state.error = error;
      }),

      clearError: () => set((state) => {
        state.error = null;
      }),

      reset: () => set((state) => {
        Object.assign(state, initialState);
      }),
    })),
    {
      name: 'api-catalog-store',
      partialize: (state) => ({
        viewMode: state.viewMode,
        pageSize: state.pageSize,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
        filters: state.filters,
      }),
    }
  )
);
