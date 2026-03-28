/**
 * React Query hooks for the Governance Explorer.
 *
 * Provides data-fetching and mutation hooks for all governance
 * entity types: APIs, Endpoints, Parameters, Schemas, Properties,
 * Responses, Security Schemes, and Servers.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GovernanceService } from '@/services/governanceService';
import type {
  UpdateAPIFields,
  UpdateEndpointFields,
  UpdateParameterFields,
  UpdateSchemaFields,
  UpdatePropertyFields,
  UpdateResponseFields,
  UpdateSecuritySchemeFields,
} from '@/services/governanceService';

// ════════════════════════════════════════════════════════════════
// Query Keys
// ════════════════════════════════════════════════════════════════

export const govKeys = {
  all: ['governance'] as const,
  apis: () => [...govKeys.all, 'apis'] as const,
  apiDetail: (apiId: string) => [...govKeys.all, 'api-detail', apiId] as const,
  fullApiDetail: (apiId: string) => [...govKeys.all, 'full-api', apiId] as const,
  endpoints: () => [...govKeys.all, 'endpoints'] as const,
  endpoint: (id: string) => [...govKeys.all, 'endpoint', id] as const,
  parameters: (endpointId: string) => [...govKeys.all, 'params', endpointId] as const,
  responses: (endpointId: string) => [...govKeys.all, 'responses', endpointId] as const,
  schemas: () => [...govKeys.all, 'schemas'] as const,
  schema: (id: string) => [...govKeys.all, 'schema', id] as const,
  schemaProperties: (schemaId: string) => [...govKeys.all, 'schema-props', schemaId] as const,
  securitySchemes: (apiId: string) => [...govKeys.all, 'security', apiId] as const,
  statistics: () => [...govKeys.all, 'statistics'] as const,
  health: () => [...govKeys.all, 'health'] as const,
  // Backward-compat
  tables: (offset: number, limit: number) => [...govKeys.all, 'tables', { offset, limit }] as const,
  columns: (tableId: string, offset: number, limit: number) => [...govKeys.all, 'columns', tableId, { offset, limit }] as const,
};

const STALE = 5 * 60_000; // 5 minutes

// ════════════════════════════════════════════════════════════════
// Read Hooks
// ════════════════════════════════════════════════════════════════

/** List all governed APIs. */
export function useGovernanceApis(enabled = true) {
  return useQuery({
    queryKey: govKeys.apis(),
    queryFn: async () => {
      const res = await GovernanceService.listApis(0, 500);
      return res.data;
    },
    enabled,
    staleTime: STALE,
  });
}

/**
 * Get full API details (all child entities) via catalog endpoint.
 * This is the primary data source for the Governance Explorer.
 */
export function useFullApiDetails(apiId: string | null, enabled = true) {
  return useQuery({
    queryKey: apiId ? govKeys.fullApiDetail(apiId) : ['governance', 'full-api', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('apiId required');
      const res = await GovernanceService.getFullApiDetails(apiId);
      if (!res.data.success) throw new Error('Failed to load API details');
      return res.data;
    },
    enabled: enabled && !!apiId,
    staleTime: STALE,
  });
}

/** Get a single API's governance metadata. */
export function useGovernanceApi(apiId: string | null, enabled = true) {
  return useQuery({
    queryKey: apiId ? govKeys.apiDetail(apiId) : ['governance', 'api-detail', 'none'],
    queryFn: async () => {
      if (!apiId) throw new Error('apiId required');
      const res = await GovernanceService.getApi(apiId);
      return res.data;
    },
    enabled: enabled && !!apiId,
    staleTime: STALE,
  });
}

/** Get governance statistics. */
export function useGovernanceStatistics(enabled = true) {
  return useQuery({
    queryKey: govKeys.statistics(),
    queryFn: async () => {
      const res = await GovernanceService.getStatistics();
      if (!res.data.success) throw new Error('Failed to load governance statistics');
      return res.data.statistics;
    },
    enabled,
    staleTime: STALE,
  });
}

/** Governance health check. */
export function useGovernanceHealth(enabled = true) {
  return useQuery({
    queryKey: govKeys.health(),
    queryFn: () => GovernanceService.healthCheck(),
    enabled,
    staleTime: 60_000,
  });
}

// ── Backward-compatible hooks ─────────────────────────────────

export function useGovernedEndpoints(offset = 0, limit = 50, enabled = true) {
  return useQuery({
    queryKey: govKeys.endpoints(),
    queryFn: async () => {
      const res = await GovernanceService.listEndpoints(offset, limit);
      return res.data;
    },
    enabled,
    staleTime: STALE,
  });
}

export function useGovernedTables(offset = 0, limit = 50, enabled = true) {
  return useQuery({
    queryKey: govKeys.tables(offset, limit),
    queryFn: async () => {
      const res = await GovernanceService.listTables(offset, limit);
      if (!res.data.success) throw new Error('Failed to load tables');
      return res.data;
    },
    enabled,
    staleTime: STALE,
  });
}

export function useGovernedColumns(tableId: string | null, offset = 0, limit = 200, enabled = true) {
  return useQuery({
    queryKey: tableId ? govKeys.columns(tableId, offset, limit) : ['governance', 'columns', 'none'],
    queryFn: async () => {
      if (!tableId) throw new Error('tableId required');
      const res = await GovernanceService.listColumns(tableId, offset, limit);
      if (!res.data.success) throw new Error('Failed to load columns');
      return res.data;
    },
    enabled: enabled && !!tableId,
    staleTime: STALE,
  });
}

// ════════════════════════════════════════════════════════════════
// Mutation Hooks
// ════════════════════════════════════════════════════════════════

/** Update any governance entity. Invalidates the full-api cache. */
export function useUpdateGovernanceEntity() {
  const qc = useQueryClient();

  const updateApi = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateAPIFields }) =>
      GovernanceService.updateApi(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateEndpoint = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateEndpointFields }) =>
      GovernanceService.updateEndpoint(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateParameter = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateParameterFields }) =>
      GovernanceService.updateParameter(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateSchema = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateSchemaFields }) =>
      GovernanceService.updateSchema(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateProperty = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdatePropertyFields }) =>
      GovernanceService.updateProperty(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateResponse = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateResponseFields }) =>
      GovernanceService.updateResponse(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  const updateSecurityScheme = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateSecuritySchemeFields }) =>
      GovernanceService.updateSecurityScheme(id, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: govKeys.all }),
  });

  return {
    updateApi,
    updateEndpoint,
    updateParameter,
    updateSchema,
    updateProperty,
    updateResponse,
    updateSecurityScheme,
  };
}
