import axios from 'axios';
import type { 
  API,
  APIDetails,
  APIListResponse,
  APISearchResponse,
  APIDetailsResponse,
  APIRegistrationResponse,
  CatalogStatisticsResponse,
  APIFilters,
  APISearchFilters,
  APIRegistrationRequest,
  APIFileRegistrationRequest 
} from '@/types/apiCatalog';

// Get the base URL from environment variables
const getBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (apiUrl) {
    return apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  }
  return 'http://localhost:5000';
};

const BASE_URL = getBaseUrl();
const API_CATALOG_BASE = `${BASE_URL}/api/v1/catalog`;

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_CATALOG_BASE,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API Catalog] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API Catalog] Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Catalog] Response ${response.status} from ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('[API Catalog] Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export class APICatalogService {
  /**
   * Get all APIs with pagination and optional filtering
   */
  static async getAPIs(params: {
    offset?: number;
    limit?: number;
    status?: string;
  } = {}): Promise<APIListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.offset !== undefined) {
      queryParams.append('offset', params.offset.toString());
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params.status) {
      queryParams.append('status', params.status);
    }

    const url = `/apis${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<APIListResponse>(url);
    return response.data;
  }

  /**
   * Search APIs with advanced filtering
   */
  static async searchAPIs(params: APISearchFilters): Promise<APISearchResponse> {
    const searchRequest = {
      query: params.query,
      tags: params.tags || [],
      status: params.status,
      http_methods: params.httpMethods || [],
      offset: params.offset || 0,
      limit: params.limit || 20,
    };

    const response = await apiClient.post<APISearchResponse>('/search', searchRequest);
    return response.data;
  }

  /**
   * Get detailed API information
   */
  static async getAPIDetails(apiId: string, includeRelationships: boolean = true): Promise<APIDetailsResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append('include_relationships', includeRelationships.toString());
    
    const url = `/apis/${encodeURIComponent(apiId)}?${queryParams.toString()}`;
    const response = await apiClient.get<APIDetailsResponse>(url);
    return response.data;
  }

  /**
   * Register an API from URL
   */
  static async registerAPIFromURL(request: APIRegistrationRequest): Promise<APIRegistrationResponse> {
    const response = await apiClient.post<APIRegistrationResponse>('/register/url', request);
    return response.data;
  }

  /**
   * Register an API from uploaded file
   * @param request File registration request with optional auto_govern and collection_only flags
   */
  static async registerAPIFromFile(request: APIFileRegistrationRequest): Promise<APIRegistrationResponse> {
    const formData = new FormData();
    formData.append('file', request.file);
    
    if (request.tags && request.tags.length > 0) {
      formData.append('tags', request.tags.join(','));
    }
    
    // Add governance and collection filtering options
    formData.append('auto_govern', String(request.auto_govern ?? true));
    formData.append('collection_only', String(request.collection_only ?? true));

    const response = await apiClient.post<APIRegistrationResponse>('/register/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * Register multiple APIs in bulk
   */
  static async registerAPIsBulk(apiSpecs: Array<{
    source: string;
    tags?: string[];
    auto_govern?: boolean;
    collection_only?: boolean;
  }>): Promise<{
    message: string;
    data: {
      total_specs: number;
      successful_registrations: number;
      failed_registrations: number;
      results: Array<{ source: string; success: boolean; error?: string; api_id?: string }>;
    };
  }> {
    const response = await apiClient.post('/register/bulk', { api_specs: apiSpecs });
    return response.data;
  }

  /**
   * Delete an API from the catalog
   */
  static async deleteAPI(apiId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/apis/${encodeURIComponent(apiId)}`);
    return response.data;
  }

  /**
   * Get catalog statistics
   */
  static async getCatalogStatistics(): Promise<CatalogStatisticsResponse> {
    const response = await apiClient.get<CatalogStatisticsResponse>('/statistics');
    return response.data;
  }

  /**
   * Check catalog health
   */
  static async checkHealth(): Promise<{
    status: string;
    message: string;
    data?: any;
  }> {
    const response = await apiClient.get('/health');
    return response.data;
  }

  /**
   * Create API relationship
   */
  static async createAPIRelationship(params: {
    sourceApiId: string;
    targetApiId: string;
    relationshipType: string;
    description?: string;
  }): Promise<{ message: string; data: any }> {
    const request = {
      source_api_id: params.sourceApiId,
      target_api_id: params.targetApiId,
      relationship_type: params.relationshipType,
      description: params.description,
    };

    const response = await apiClient.post('/relationships', request);
    return response.data;
  }

  /**
   * Get API lineage information
   */
  static async getAPILineage(apiId: string): Promise<{ message: string; data: any }> {
    const response = await apiClient.get(`/apis/${encodeURIComponent(apiId)}/lineage`);
    return response.data;
  }

  /**
   * Analyze API compatibility
   */
  static async analyzeAPICompatibility(
    apiId1: string, 
    apiId2: string
  ): Promise<{ message: string; data: any }> {
    const response = await apiClient.get(
      `/apis/${encodeURIComponent(apiId1)}/compatibility/${encodeURIComponent(apiId2)}`
    );
    return response.data;
  }

  /**
   * Get endpoints for a specific API with pagination
   */
  static async getAPIEndpoints(
    apiId: string,
    params: { offset?: number; limit?: number } = {}
  ): Promise<{
    message: string;
    data: {
      success: boolean;
      api_id: string;
      endpoints: any[];
      total_count: number;
      offset: number;
      limit: number;
    };
  }> {
    const queryParams = new URLSearchParams();
    if (params.offset !== undefined) {
      queryParams.append('offset', params.offset.toString());
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/apis/${encodeURIComponent(apiId)}/endpoints${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  }

  /**
   * Get schemas for a specific API with pagination
   */
  static async getAPISchemas(
    apiId: string,
    params: { offset?: number; limit?: number } = {}
  ): Promise<{
    message: string;
    data: {
      success: boolean;
      api_id: string;
      schemas: any[];
      total_count: number;
      offset: number;
      limit: number;
    };
  }> {
    const queryParams = new URLSearchParams();
    if (params.offset !== undefined) {
      queryParams.append('offset', params.offset.toString());
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    
    const url = `/apis/${encodeURIComponent(apiId)}/schemas${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  }

  /**
   * Get relationships for a specific API
   */
  static async getAPIRelationships(apiId: string): Promise<{
    message: string;
    data: {
      api_id: string;
      relationships: any[];
    };
  }> {
    const response = await apiClient.get(`/apis/${encodeURIComponent(apiId)}/relationships`);
    return response.data;
  }

  /**
   * Delete an API relationship
   */
  static async deleteAPIRelationship(relationshipId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await apiClient.delete(`/relationships/${encodeURIComponent(relationshipId)}`);
    return response.data;
  }
}

// Helper functions for data transformation
export const transformAPIData = (apiData: any): API => {
  return {
    id: apiData.api_id || apiData.id,
    name: apiData.name || apiData.title,
    title: apiData.title || apiData.name,
    version: apiData.version,
    description: apiData.description,
    status: apiData.status || 'active',
    tags: apiData.tags || [],
    created_at: apiData.created_at || apiData.created_date,
    updated_at: apiData.updated_at || apiData.last_modified,
    endpoints_count: apiData.endpoints_count || 0,
    schemas_count: apiData.schemas_count || 0,
    openapi_version: apiData.openapi_version || '3.0.0',
    base_url: apiData.base_url,
    contact_email: apiData.contact_email,
    license_name: apiData.license_name,
    server_urls: apiData.server_urls || [],
  };
};

export const transformAPIDetailsData = (apiData: any): APIDetails => {
  const baseApi = transformAPIData(apiData);
  
  // Transform endpoints to match the expected interface
  const transformedEndpoints = (apiData.endpoints || []).map((endpoint: any) => ({
    id: endpoint.endpoint_id || endpoint.id,
    path: endpoint.path,
    method: endpoint.http_method || endpoint.method,
    summary: endpoint.summary,
    description: endpoint.description,
    tags: endpoint.tags || [],
    parameters: endpoint.parameters || [],
    request_body: endpoint.request_bodies?.[0], // Take first request body if exists
    responses: endpoint.responses || [],
  }));
  
  return {
    ...baseApi,
    endpoints: transformedEndpoints,
    schemas: apiData.schemas || [],
    security_schemes: apiData.security_schemes || [],
    relationships: apiData.relationships || [],
  };
};

// Error handling utilities
export class APICatalogError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'UNKNOWN_ERROR',
    public details?: any
  ) {
    super(message);
    this.name = 'APICatalogError';
  }

  static fromAxiosError(error: any): APICatalogError {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      return new APICatalogError(
        data?.message || data?.detail || error.message || 'API request failed',
        status,
        data?.code || `HTTP_${status}`,
        data
      );
    } else if (error.request) {
      return new APICatalogError(
        'Network error - please check your connection',
        0,
        'NETWORK_ERROR',
        error.request
      );
    } else {
      return new APICatalogError(
        error.message || 'Unknown error occurred',
        500,
        'UNKNOWN_ERROR',
        error
      );
    }
  }
}
