// API Catalog specific types for the dashboard UI
export interface API {
  id: string;
  name: string;
  title: string;
  version: string;
  description?: string;
  status: APIStatus;
  tags: string[];
  created_at: string;
  updated_at: string;
  endpoints_count: number;
  schemas_count: number;
  openapi_version: string;
  base_url?: string;
  contact_email?: string;
  license_name?: string;
  server_urls: string[];
}

export type APIStatus = 'active' | 'deprecated' | 'beta' | 'draft';

export interface APIEndpoint {
  id: string;
  path: string;
  method: HTTPMethod;
  summary?: string;
  description?: string;
  tags: string[];
  parameters: APIParameter[];
  request_body?: APIRequestBody;
  responses: APIResponse[];
}

export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

export interface APIParameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  description?: string;
  required: boolean;
  schema_type: string;
  example?: any;
}

export interface APIRequestBody {
  description?: string;
  content_type: string;
  schema: APISchema;
  required: boolean;
}

export interface APIResponse {
  status_code: string;
  description?: string;
  content_type?: string;
  schema?: APISchema;
}

export interface APISchema {
  id: string;
  name: string;
  type: string;
  description?: string;
  properties?: Record<string, any>;
  required_fields?: string[];
  example?: any;
}

export interface APIDetails extends API {
  endpoints: APIEndpoint[];
  schemas: APISchema[];
  security_schemes: APISecurityScheme[];
  relationships?: APIRelationship[];
}

export interface APISecurityScheme {
  name: string;
  type: string;
  description?: string;
  scheme?: string;
  bearer_format?: string;
  flows?: any;
}

export interface APIRelationship {
  id: string;
  source_api_id: string;
  target_api_id: string;
  relationship_type: string;
  description?: string;
  created_at: string;
}

// API response types
export interface APIListResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    apis: API[];
    total_count: number;
    offset: number;
    limit: number;
    has_more: boolean;
  };
}

export interface APISearchResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    apis: API[];
    search_query?: string;
    filters: Record<string, any>;
    total_count: number;
    offset: number;
    limit: number;
    has_more: boolean;
  };
}

export interface APIDetailsResponse {
  message: string;
  data: {
    success: boolean;
    api_id?: string;
    name?: string;
    version?: string;
    description?: string;
    status?: string;
    tags?: string[];
    contact_info?: any;
    license_info?: any;
    terms_of_service?: string;
    servers?: any[];
    openapi_spec_url?: string;
    created_date?: string;
    last_modified?: string;
    endpoints?: any[];
    schemas?: any[];
    security_schemes?: any[];
    relationships?: any;
  };
}

export interface APIRegistrationResponse {
  success: boolean;
  message: string;
  data: {
    api_id: string;
    title: string;
    version: string;
    endpoints_registered: number;
    schemas_registered: number;
    endpoints_filtered?: number;  // Number of endpoints filtered out (collection_only mode)
    collection_only?: boolean;    // Whether collection filtering was applied
  };
}

// Endpoint list response (for /apis/{id}/endpoints)
export interface APIEndpointsResponse {
  message: string;
  data: {
    success: boolean;
    api_id: string;
    endpoints: APIEndpoint[];
    total_count: number;
    offset: number;
    limit: number;
  };
}

// Schema list response (for /apis/{id}/schemas)
export interface APISchemasResponse {
  message: string;
  data: {
    success: boolean;
    api_id: string;
    schemas: APISchema[];
    total_count: number;
    offset: number;
    limit: number;
  };
}

// Relationship list response (for /apis/{id}/relationships)
export interface APIRelationshipsResponse {
  message: string;
  data: {
    api_id: string;
    relationships: APIRelationship[];
  };
}

// Create relationship response
export interface CreateRelationshipResponse {
  message: string;
  data: {
    relationship_id: string;
    source_api_id: string;
    target_api_id: string;
    relationship_type: string;
  };
}

// Delete relationship response
export interface DeleteRelationshipResponse {
  success: boolean;
  message: string;
}

export interface CatalogStatisticsResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    statistics: CatalogStatistics;
  };
}

export interface CatalogStatistics {
  total_apis: number;
  active_apis: number;
  deprecated_apis: number;
  beta_apis: number;
  total_endpoints: number;
  endpoints_by_method: Record<HTTPMethod, number>;
  total_schemas: number;
  total_parameters: number;
  total_relationships: number;
  catalog_health: {
    apis_with_documentation: number;
    deprecated_ratio: number;
    average_endpoints_per_api: number;
  };
  // Optional fields that might be in some responses
  apis_by_status?: Record<APIStatus, number>;
  apis_by_http_method?: Record<HTTPMethod, number>;
  most_common_tags?: Array<{ tag: string; count: number }>;
  recent_registrations?: API[];
}

// Filter and search types
export interface APIFilters {
  status?: APIStatus;
  tags?: string[];
  httpMethods?: HTTPMethod[];
  hasEndpoints?: boolean;
  hasSchemas?: boolean;
}

export interface APISearchFilters extends APIFilters {
  query?: string;
  offset?: number;
  limit?: number;
}

// Pagination types
export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Error types
export interface APICatalogError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Registration types
export interface APIRegistrationRequest {
  spec_url?: string;
  tags?: string[];
  auto_govern?: boolean;
  collection_only?: boolean;
}

export interface APIFileRegistrationRequest {
  file: File;
  tags?: string[];
  auto_govern?: boolean;
  collection_only?: boolean;
}

export interface BulkRegistrationRequest {
  api_specs: Array<{
    source: string;
    tags?: string[];
    auto_govern?: boolean;
    collection_only?: boolean;
  }>;
}

export interface BulkRegistrationResponse {
  message: string;
  data: {
    total_specs: number;
    successful_registrations: number;
    failed_registrations: number;
    results: Array<{
      source: string;
      success: boolean;
      error?: string;
      api_id?: string;
    }>;
  };
}

// Store types for Zustand
export interface APICatalogState {
  apis: API[];
  selectedAPI: APIDetails | null;
  searchQuery: string;
  filters: APIFilters;
  pagination: Pagination;
  statistics: CatalogStatistics | null;
  isLoading: boolean;
  error: string | null;
  
  // View preferences
  viewMode: 'grid' | 'list';
  pageSize: number;
  sortBy: 'name' | 'created_at' | 'updated_at' | 'endpoints_count';
  sortOrder: 'asc' | 'desc';
}

export interface APICatalogActions {
  // API data actions
  setAPIs: (apis: API[]) => void;
  setSelectedAPI: (api: APIDetails | null) => void;
  updateAPI: (apiId: string, updates: Partial<API>) => void;
  removeAPI: (apiId: string) => void;
  
  // Search and filter actions
  setSearchQuery: (query: string) => void;
  setFilters: (filters: APIFilters) => void;
  clearFilters: () => void;
  
  // Pagination actions
  setPagination: (pagination: Partial<Pagination>) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  
  // Statistics actions
  setStatistics: (statistics: CatalogStatistics) => void;
  
  // View actions
  setViewMode: (viewMode: 'grid' | 'list') => void;
  setSortBy: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  
  // State management
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export interface APICatalogStore extends APICatalogState, APICatalogActions {}
