import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { APICatalogService, APICatalogError, transformAPIData, transformAPIDetailsData } from '@/services/apiCatalogService';
import { useAPICatalogStore } from '@/store/apiCatalogStore';
import type { 
  APIFilters,
  APISearchFilters,
  APIRegistrationRequest,
  APIFileRegistrationRequest,
  API,
  APIDetails 
} from '@/types/apiCatalog';

// Query keys for cache management
export const apiCatalogQueryKeys = {
  apis: ['api-catalog', 'apis'] as const,
  apiList: (filters: APIFilters, offset: number, limit: number) => 
    ['api-catalog', 'apis', 'list', { filters, offset, limit }] as const,
  apiSearch: (searchParams: APISearchFilters) => 
    ['api-catalog', 'apis', 'search', searchParams] as const,
  apiDetails: (apiId: string, includeRelationships: boolean = true) => 
    ['api-catalog', 'api', apiId, { includeRelationships }] as const,
  apiEndpoints: (apiId: string, offset: number, limit: number) =>
    ['api-catalog', 'api', apiId, 'endpoints', { offset, limit }] as const,
  apiSchemas: (apiId: string, offset: number, limit: number) =>
    ['api-catalog', 'api', apiId, 'schemas', { offset, limit }] as const,
  apiRelationships: (apiId: string) =>
    ['api-catalog', 'api', apiId, 'relationships'] as const,
  statistics: ['api-catalog', 'statistics'] as const,
  health: ['api-catalog', 'health'] as const,
  lineage: (apiId: string) => ['api-catalog', 'lineage', apiId] as const,
  compatibility: (apiId1: string, apiId2: string) => 
    ['api-catalog', 'compatibility', apiId1, apiId2] as const,
};

// Custom hooks for API Catalog operations

/**
 * Hook to fetch APIs with pagination and filtering
 */
export const useAPIs = (
  filters: APIFilters = {},
  offset: number = 0,
  limit: number = 20,
  enabled: boolean = true
) => {
  const { setAPIs, setLoading, setError, setPagination } = useAPICatalogStore();

  return useQuery({
    queryKey: apiCatalogQueryKeys.apiList(filters, offset, limit),
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);

        const requestParams: {
          offset: number;
          limit: number;
          status?: string;
        } = {
          offset,
          limit,
        };

        if (filters.status) {
          requestParams.status = filters.status;
        }

        const response = await APICatalogService.getAPIs(requestParams);

        if (response.data && response.data.success) {
          const apis = response.data.apis.map(transformAPIData);
          
          // Create pagination object from response data
          const pagination = {
            total_count: response.data.total_count,
            offset: response.data.offset,
            limit: response.data.limit,
            has_more: response.data.has_more,
          };
          
          // Update store
          setAPIs(apis);
          setPagination({
            page: Math.floor(offset / limit) + 1,
            pageSize: limit,
            total: response.data.total_count,
            totalPages: Math.ceil(response.data.total_count / limit),
            hasNext: response.data.has_more,
            hasPrev: offset > 0,
          });

          return { apis, pagination };
        } else {
          throw new Error(response.message || 'Failed to fetch APIs');
        }
      } catch (error) {
        const catalogError = APICatalogError.fromAxiosError(error);
        setError(catalogError.message);
        throw catalogError;
      } finally {
        setLoading(false);
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

/**
 * Hook to search APIs with advanced filtering
 */
export const useAPISearch = (
  searchParams: APISearchFilters,
  enabled: boolean = true
) => {
  const { setAPIs, setLoading, setError, setPagination } = useAPICatalogStore();

  return useQuery({
    queryKey: apiCatalogQueryKeys.apiSearch(searchParams),
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await APICatalogService.searchAPIs(searchParams);

        if (response.data && response.data.success) {
          const apis = response.data.apis.map(transformAPIData);
          
          // Create pagination object from response data
          const pagination = {
            total_count: response.data.total_count,
            offset: response.data.offset,
            limit: response.data.limit,
            has_more: response.data.has_more,
          };
          
          // Update store
          setAPIs(apis);
          setPagination({
            page: Math.floor((searchParams.offset || 0) / (searchParams.limit || 20)) + 1,
            pageSize: searchParams.limit || 20,
            total: response.data.total_count,
            totalPages: Math.ceil(response.data.total_count / (searchParams.limit || 20)),
            hasNext: response.data.has_more,
            hasPrev: (searchParams.offset || 0) > 0,
          });

          return { apis, pagination, searchQuery: searchParams.query, filters: response.data.filters };
        } else {
          throw new Error(response.message || 'Failed to search APIs');
        }
      } catch (error) {
        const catalogError = APICatalogError.fromAxiosError(error);
        setError(catalogError.message);
        throw catalogError;
      } finally {
        setLoading(false);
      }
    },
    enabled: enabled && (!!searchParams.query || Object.keys(searchParams).length > 2), // Only search if there's a query or filters
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  });
};

/**
 * Hook to fetch detailed API information
 */
export const useAPIDetails = (
  apiId: string | null,
  includeRelationships: boolean = true,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: apiId ? apiCatalogQueryKeys.apiDetails(apiId, includeRelationships) : ['api-details', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('API ID is required');

      try {
        const response = await APICatalogService.getAPIDetails(apiId, includeRelationships);

        // Check if the response has data and data.success is true
        if (response.data && response.data.success) {
          // The API details are directly in response.data, not in response.data.api
          const apiDetails = transformAPIDetailsData(response.data);
          return apiDetails;
        } else {
          throw new Error(response.message || 'Failed to fetch API details');
        }
      } catch (error) {
        const catalogError = APICatalogError.fromAxiosError(error);
        throw catalogError;
      }
    },
    enabled: enabled && !!apiId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes (replaced cacheTime)
    retry: 2,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

/**
 * Hook to fetch catalog statistics
 */
export const useCatalogStatistics = (enabled: boolean = true) => {
  const { setStatistics, setError } = useAPICatalogStore();

  return useQuery({
    queryKey: apiCatalogQueryKeys.statistics,
    queryFn: async () => {
      try {
        const response = await APICatalogService.getCatalogStatistics();

        if (response.data && response.data.success) {
          const statistics = response.data.statistics;
          
          // Update store
          setStatistics(statistics);

          return statistics;
        } else {
          throw new Error(response.message || 'Failed to fetch statistics');
        }
      } catch (error) {
        const catalogError = APICatalogError.fromAxiosError(error);
        setError(catalogError.message);
        throw catalogError;
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

/**
 * Hook to check catalog health
 */
export const useCatalogHealth = () => {
  return useQuery({
    queryKey: apiCatalogQueryKeys.health,
    queryFn: () => APICatalogService.checkHealth(),
    refetchInterval: 30000, // Check every 30 seconds
    retry: 1,
    staleTime: 0, // Always fresh
  });
};

// Mutation hooks

/**
 * Hook to register API from URL
 */
export const useRegisterAPIFromURL = () => {
  const queryClient = useQueryClient();
  const { setError } = useAPICatalogStore();

  return useMutation({
    mutationFn: (request: APIRegistrationRequest) => APICatalogService.registerAPIFromURL(request),
    onSuccess: (data) => {
      // Invalidate and refetch APIs
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.apis });
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.statistics });
      
      console.log('API registered successfully:', data);
    },
    onError: (error) => {
      const catalogError = APICatalogError.fromAxiosError(error);
      setError(catalogError.message);
      console.error('Failed to register API from URL:', catalogError);
    },
  });
};

/**
 * Hook to register API from file
 */
export const useRegisterAPIFromFile = () => {
  const queryClient = useQueryClient();
  const { setError } = useAPICatalogStore();

  return useMutation({
    mutationFn: (request: APIFileRegistrationRequest) => APICatalogService.registerAPIFromFile(request),
    onSuccess: (data) => {
      // Invalidate and refetch APIs
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.apis });
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.statistics });
      
      console.log('API registered successfully:', data);
    },
    onError: (error) => {
      const catalogError = APICatalogError.fromAxiosError(error);
      setError(catalogError.message);
      console.error('Failed to register API from file:', catalogError);
    },
  });
};

/**
 * Hook to delete API
 */
export const useDeleteAPI = () => {
  const queryClient = useQueryClient();
  const { removeAPI, setSelectedAPI, setError } = useAPICatalogStore();

  return useMutation({
    mutationFn: (apiId: string) => APICatalogService.deleteAPI(apiId),
    onSuccess: (data, apiId) => {
      // Update store
      removeAPI(apiId);
      setSelectedAPI(null);
      
      // Invalidate and refetch APIs
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.apis });
      queryClient.invalidateQueries({ queryKey: apiCatalogQueryKeys.statistics });
      
      console.log('API deleted successfully:', data);
    },
    onError: (error) => {
      const catalogError = APICatalogError.fromAxiosError(error);
      setError(catalogError.message);
      console.error('Failed to delete API:', catalogError);
    },
  });
};

/**
 * Hook to create API relationship
 */
export const useCreateAPIRelationship = () => {
  const queryClient = useQueryClient();
  const { setError } = useAPICatalogStore();

  return useMutation({
    mutationFn: (params: {
      sourceApiId: string;
      targetApiId: string;
      relationshipType: string;
      description?: string;
    }) => APICatalogService.createAPIRelationship(params),
    onSuccess: (data, variables) => {
      // Invalidate API details for both related APIs
      queryClient.invalidateQueries({ 
        queryKey: apiCatalogQueryKeys.apiDetails(variables.sourceApiId) 
      });
      queryClient.invalidateQueries({ 
        queryKey: apiCatalogQueryKeys.apiDetails(variables.targetApiId) 
      });
      
      console.log('API relationship created successfully:', data);
    },
    onError: (error) => {
      const catalogError = APICatalogError.fromAxiosError(error);
      setError(catalogError.message);
      console.error('Failed to create API relationship:', catalogError);
    },
  });
};

/**
 * Hook to get API lineage
 */
export const useAPILineage = (apiId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: apiId ? apiCatalogQueryKeys.lineage(apiId) : ['lineage', 'none'],
    queryFn: () => {
      if (!apiId) throw new Error('API ID is required');
      return APICatalogService.getAPILineage(apiId);
    },
    enabled: enabled && !!apiId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

/**
 * Hook to analyze API compatibility
 */
export const useAPICompatibility = (
  apiId1: string | null, 
  apiId2: string | null, 
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: (apiId1 && apiId2) 
      ? apiCatalogQueryKeys.compatibility(apiId1, apiId2) 
      : ['compatibility', 'none'],
    queryFn: () => {
      if (!apiId1 || !apiId2) throw new Error('Both API IDs are required');
      return APICatalogService.analyzeAPICompatibility(apiId1, apiId2);
    },
    enabled: enabled && !!(apiId1 && apiId2),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

// Helper hooks

/**
 * Hook to preload API data for better UX
 */
export const usePreloadAPIData = () => {
  const queryClient = useQueryClient();

  return {
    preloadAPIDetails: (apiId: string) => {
      queryClient.prefetchQuery({
        queryKey: apiCatalogQueryKeys.apiDetails(apiId),
        queryFn: () => APICatalogService.getAPIDetails(apiId, true),
        staleTime: 10 * 60 * 1000,
      });
    },
    
    preloadAPILineage: (apiId: string) => {
      queryClient.prefetchQuery({
        queryKey: apiCatalogQueryKeys.lineage(apiId),
        queryFn: () => APICatalogService.getAPILineage(apiId),
        staleTime: 10 * 60 * 1000,
      });
    },
  };
};

/**
 * Hook to refresh all API catalog data
 */
export const useRefreshCatalog = () => {
  const queryClient = useQueryClient();

  return () => {
    // Invalidate all API catalog queries
    queryClient.invalidateQueries({ queryKey: ['api-catalog'] });
  };
};

/**
 * Hook to fetch endpoints for a specific API
 */
export const useAPIEndpoints = (
  apiId: string | null,
  offset: number = 0,
  limit: number = 100,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: apiId
      ? apiCatalogQueryKeys.apiEndpoints(apiId, offset, limit)
      : ['api-catalog', 'endpoints', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('API ID is required');
      const response = await APICatalogService.getAPIEndpoints(apiId, { offset, limit });
      return response.data;
    },
    enabled: enabled && !!apiId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

/**
 * Hook to fetch schemas for a specific API
 */
export const useAPISchemas = (
  apiId: string | null,
  offset: number = 0,
  limit: number = 100,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: apiId
      ? apiCatalogQueryKeys.apiSchemas(apiId, offset, limit)
      : ['api-catalog', 'schemas', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('API ID is required');
      const response = await APICatalogService.getAPISchemas(apiId, { offset, limit });
      return response.data;
    },
    enabled: enabled && !!apiId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

/**
 * Hook to fetch relationships for a specific API
 */
export const useAPIRelationships = (
  apiId: string | null,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: apiId
      ? apiCatalogQueryKeys.apiRelationships(apiId)
      : ['api-catalog', 'relationships', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('API ID is required');
      const response = await APICatalogService.getAPIRelationships(apiId);
      return response.data;
    },
    enabled: enabled && !!apiId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

/**
 * Hook to delete an API relationship
 */
export const useDeleteAPIRelationship = (
  options?: {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
  }
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (relationshipId: string) => APICatalogService.deleteAPIRelationship(relationshipId),
    onSuccess: () => {
      // Invalidate relationship queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['api-catalog'] });
      options?.onSuccess?.();
    },
    onError: (error: any) => {
      const apiError = APICatalogError.fromAxiosError(error);
      options?.onError?.(apiError);
    },
  });
};

/**
 * Hook for bulk API registration
 */
export const useBulkRegisterAPIs = (
  options?: {
    onSuccess?: (data: any) => void;
    onError?: (error: Error) => void;
  }
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (apiSpecs: Array<{
      source: string;
      tags?: string[];
      auto_govern?: boolean;
      collection_only?: boolean;
    }>) => APICatalogService.registerAPIsBulk(apiSpecs),
    onSuccess: (data) => {
      // Invalidate all catalog queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ['api-catalog'] });
      options?.onSuccess?.(data);
    },
    onError: (error: any) => {
      const apiError = APICatalogError.fromAxiosError(error);
      options?.onError?.(apiError);
    },
  });
};
