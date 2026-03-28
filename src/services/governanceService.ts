/**
 * Governance Service — Normalized 13-Index API Client.
 *
 * Provides typed methods for all governance and catalog endpoints,
 * covering APIs, Endpoints, Parameters, Schemas, Properties,
 * Responses, Security Schemes, and Servers.
 *
 * Read operations use both governance and catalog APIs.
 * Write (update) operations use governance API exclusively.
 */
import axios from 'axios';

// ─── Base URL ──────────────────────────────────────────────────
const getBaseUrl = (): string => {
  const apiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (apiUrl) return apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  return 'http://localhost:5000';
};

const BASE_URL = getBaseUrl();
const GOVERNANCE_BASE = `${BASE_URL}/api/v1/governance`;
const CATALOG_BASE = `${BASE_URL}/api/v1/catalog`;

// ─── Axios Instances ───────────────────────────────────────────
const govClient = axios.create({
  baseURL: GOVERNANCE_BASE,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

const catalogClient = axios.create({
  baseURL: CATALOG_BASE,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// Request/response logging (shared)
[govClient, catalogClient].forEach((client) => {
  client.interceptors.request.use(
    (cfg) => { console.log(`[Gov] ${cfg.method?.toUpperCase()} ${cfg.baseURL}${cfg.url}`); return cfg; },
    (err) => { console.error('[Gov] Request error:', err); return Promise.reject(err); },
  );
  client.interceptors.response.use(
    (res) => res,
    (err) => { console.error('[Gov] Response error:', err.response?.data || err.message); return Promise.reject(err); },
  );
});

// ════════════════════════════════════════════════════════════════
// Type Definitions
// ════════════════════════════════════════════════════════════════

export interface GovernedAPI {
  api_id: string;
  title: string;
  version: string;
  description?: string;
  business_name?: string;
  business_description?: string;
  openapi_version?: string;
  source_url?: string;
  contact_name?: string;
  contact_email?: string;
  contact_url?: string;
  license_name?: string;
  license_url?: string;
  tags?: string[];
  global_security?: any[];
  owner?: string;
  steward?: string;
  domain?: string;
  category?: string;
  lifecycle_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GovernedEndpoint {
  endpoint_id: string;
  api_id: string;
  path: string;
  http_method: string;
  operation_id?: string;
  summary?: string;
  description?: string;
  deprecated?: boolean;
  tags?: string[];
  security?: any[];
  business_name?: string;
  business_description?: string;
  owner?: string;
  steward?: string;
  visibility?: string;
  lifecycle_status?: string;
  domain?: string;
  parameters?: GovernedParameter[];
  request_bodies?: GovernedRequestBody[];
  responses?: GovernedResponse[];
}

export interface GovernedParameter {
  parameter_id: string;
  endpoint_id: string;
  api_id: string;
  name: string;
  location: string;
  required?: boolean;
  deprecated?: boolean;
  description?: string;
  data_type?: string;
  format?: string;
  enum_values?: string[];
  style?: string;
  explode?: boolean;
  sensitivity?: string;
  pii_flag?: boolean;
  business_name?: string;
  business_description?: string;
}

export interface GovernedRequestBody {
  request_body_id: string;
  endpoint_id: string;
  api_id: string;
  description?: string;
  required?: boolean;
  content_types?: string[];
  schema_refs?: string[];
  business_name?: string;
  business_description?: string;
}

export interface GovernedResponse {
  response_id: string;
  endpoint_id: string;
  api_id: string;
  status_code: string;
  description?: string;
  content_types?: string[];
  schema_refs?: string[];
  links?: any[];
  business_name?: string;
  business_description?: string;
  headers?: GovernedResponseHeader[];
}

export interface GovernedResponseHeader {
  header_id: string;
  response_id: string;
  endpoint_id: string;
  api_id: string;
  name: string;
  description?: string;
  data_type?: string;
  sensitivity?: string;
  pii_flag?: boolean;
  business_name?: string;
  business_description?: string;
}

export interface GovernedSchema {
  schema_id: string;
  api_id: string;
  schema_name: string;
  schema_type?: string;
  description?: string;
  format?: string;
  source_ref?: string;
  required_properties?: string[];
  composition_type?: string;
  composition_refs?: string[];
  enum_values?: string[];
  business_name?: string;
  business_description?: string;
  category?: string;
  domain?: string;
  sensitivity?: string;
  lifecycle_status?: string;
  owner?: string;
  steward?: string;
  properties_list?: GovernedSchemaProperty[];
}

export interface GovernedSchemaProperty {
  property_id: string;
  schema_id: string;
  api_id: string;
  property_name: string;
  data_type?: string;
  format?: string;
  description?: string;
  required?: boolean;
  nullable?: boolean;
  read_only?: boolean;
  write_only?: boolean;
  enum_values?: string[];
  property_path?: string;
  nesting_depth?: number;
  pii_flag?: boolean;
  sensitivity?: string;
  visible?: boolean;
  masking_strategy?: string;
  business_name?: string;
  business_description?: string;
  column_category?: string;
  // Array-element & $ref linking
  items_type?: string;
  items_format?: string;
  items_ref_schema_id?: string;
  ref_schema_id?: string;
}

export interface GovernedSecurityScheme {
  security_scheme_id: string;
  api_id: string;
  scheme_name: string;
  type: string;
  name?: string;
  location?: string;
  scheme?: string;
  bearer_format?: string;
  open_id_connect_url?: string;
  flows?: any;
  business_name?: string;
  business_description?: string;
}

export interface GovernedServer {
  server_id: string;
  api_id: string;
  url: string;
  description?: string;
  variables?: Record<string, any>;
  environment?: string;
  business_name?: string;
  business_description?: string;
}

// ─── Composite Types ───────────────────────────────────────────

export interface FullAPIDetails {
  success: boolean;
  api_id: string;
  name: string;
  version: string;
  description?: string;
  business_name?: string;
  status?: string;
  tags?: string[];
  source_url?: string;
  contact?: { name?: string; email?: string; url?: string };
  license?: { name?: string; url?: string };
  servers: GovernedServer[];
  endpoints: GovernedEndpoint[];
  schemas: GovernedSchema[];
  security_schemes: GovernedSecurityScheme[];
}

export interface GovernanceStatistics {
  total_apis?: number;
  total_endpoints?: number;
  total_schemas?: number;
  total_parameters?: number;
  total_properties?: number;
  total_responses?: number;
  total_security_schemes?: number;
  total_servers?: number;
  [key: string]: any;
}

// ─── Update Request Types ──────────────────────────────────────

export interface UpdateAPIFields {
  business_name?: string;
  business_description?: string;
  owner?: string;
  steward?: string;
  domain?: string;
  category?: string;
  lifecycle_status?: string;
}

export interface UpdateEndpointFields {
  business_name?: string;
  business_description?: string;
  owner?: string;
  steward?: string;
  visibility?: string;
  lifecycle_status?: string;
  domain?: string;
}

export interface UpdateParameterFields {
  business_name?: string;
  business_description?: string;
  sensitivity?: string;
  pii_flag?: boolean;
}

export interface UpdateSchemaFields {
  business_name?: string;
  business_description?: string;
  category?: string;
  domain?: string;
  sensitivity?: string;
  lifecycle_status?: string;
  owner?: string;
  steward?: string;
}

export interface UpdatePropertyFields {
  business_name?: string;
  business_description?: string;
  sensitivity?: string;
  pii_flag?: boolean;
  visible?: boolean;
  masking_strategy?: string;
  column_category?: string;
  deprecated?: boolean;
}

export interface UpdateResponseFields {
  business_name?: string;
  business_description?: string;
}

export interface UpdateSecuritySchemeFields {
  business_name?: string;
  business_description?: string;
}

// ─── Response Wrappers ─────────────────────────────────────────
interface GovResponse<T> {
  message: string;
  data: T & { success: boolean };
}

// ════════════════════════════════════════════════════════════════
// Service Class
// ════════════════════════════════════════════════════════════════

export class GovernanceService {
  // ── LIST ────────────────────────────────────────────────────

  static async listApis(offset = 0, limit = 100) {
    const r = await govClient.get<GovResponse<{ apis: GovernedAPI[]; total_count: number }>>('/apis', {
      params: { offset, limit },
    });
    return r.data;
  }

  /** Full API details (from catalog — returns all child entities). */
  static async getFullApiDetails(apiId: string): Promise<GovResponse<FullAPIDetails>> {
    const r = await catalogClient.get(`/apis/${enc(apiId)}`, {
      params: { include_relationships: true },
    });
    return r.data;
  }

  static async getApi(apiId: string) {
    const r = await govClient.get<GovResponse<{ api: GovernedAPI }>>(`/apis/${enc(apiId)}`);
    return r.data;
  }

  static async listEndpoints(offset = 0, limit = 100) {
    const r = await govClient.get<GovResponse<{ endpoints: GovernedEndpoint[] }>>('/endpoints', {
      params: { offset, limit },
    });
    return r.data;
  }

  static async getEndpoint(endpointId: string, includeChildren = true) {
    const r = await govClient.get<GovResponse<{ endpoint: GovernedEndpoint }>>(`/endpoints/${enc(endpointId)}`, {
      params: { include_children: includeChildren },
    });
    return r.data;
  }

  static async listParameters(endpointId: string) {
    const r = await govClient.get<GovResponse<{ parameters: GovernedParameter[] }>>(
      `/endpoints/${enc(endpointId)}/parameters`,
    );
    return r.data;
  }

  static async listResponses(endpointId: string) {
    const r = await govClient.get<GovResponse<{ responses: GovernedResponse[] }>>(
      `/endpoints/${enc(endpointId)}/responses`,
    );
    return r.data;
  }

  static async listSchemas(offset = 0, limit = 100) {
    const r = await govClient.get<GovResponse<{ schemas: GovernedSchema[] }>>('/schemas', {
      params: { offset, limit },
    });
    return r.data;
  }

  static async getSchema(schemaId: string, includeProperties = true) {
    const r = await govClient.get<GovResponse<{ schema: GovernedSchema }>>(`/schemas/${enc(schemaId)}`, {
      params: { include_properties: includeProperties },
    });
    return r.data;
  }

  static async listSchemaProperties(schemaId: string, offset = 0, limit = 500) {
    const r = await govClient.get<GovResponse<{ properties: GovernedSchemaProperty[] }>>(
      `/schemas/${enc(schemaId)}/properties`,
      { params: { offset, limit } },
    );
    return r.data;
  }

  static async listSecuritySchemes(apiId: string) {
    const r = await govClient.get<GovResponse<{ security_schemes: GovernedSecurityScheme[] }>>(
      `/apis/${enc(apiId)}/security-schemes`,
    );
    return r.data;
  }

  // ── UPDATE ──────────────────────────────────────────────────

  static async updateApi(apiId: string, updates: UpdateAPIFields) {
    const r = await govClient.put(`/apis/${enc(apiId)}`, updates);
    return r.data;
  }

  static async updateEndpoint(endpointId: string, updates: UpdateEndpointFields) {
    const r = await govClient.put(`/endpoints/${enc(endpointId)}`, updates);
    return r.data;
  }

  static async updateParameter(parameterId: string, updates: UpdateParameterFields) {
    const r = await govClient.put(`/parameters/${enc(parameterId)}`, updates);
    return r.data;
  }

  static async updateSchema(schemaId: string, updates: UpdateSchemaFields) {
    const r = await govClient.put(`/schemas/${enc(schemaId)}`, updates);
    return r.data;
  }

  static async updateProperty(propertyId: string, updates: UpdatePropertyFields) {
    const r = await govClient.put(`/properties/${enc(propertyId)}`, updates);
    return r.data;
  }

  static async updateResponse(responseId: string, updates: UpdateResponseFields) {
    const r = await govClient.put(`/responses/${enc(responseId)}`, updates);
    return r.data;
  }

  static async updateSecurityScheme(id: string, updates: UpdateSecuritySchemeFields) {
    const r = await govClient.put(`/security-schemes/${enc(id)}`, updates);
    return r.data;
  }

  // ── STATISTICS & HEALTH ─────────────────────────────────────

  static async getStatistics() {
    const r = await govClient.get<GovResponse<{ statistics: GovernanceStatistics }>>('/statistics');
    return r.data;
  }

  static async healthCheck() {
    const r = await govClient.get<{ status: string; message: string; data: any }>('/health');
    return r.data;
  }

  // ── BACKWARD-COMPATIBLE ─────────────────────────────────────

  static async listTables(offset = 0, limit = 100) {
    return govClient.get('/tables', { params: { offset, limit } }).then((r) => r.data);
  }

  static async listColumns(tableId: string, offset = 0, limit = 500) {
    return govClient.get(`/tables/${enc(tableId)}/columns`, { params: { offset, limit } }).then((r) => r.data);
  }
}

function enc(s: string) {
  return encodeURIComponent(s);
}
