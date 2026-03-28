/**
 * EntityDetailPanel — Right panel for the Governance Explorer.
 *
 * Renders entity-specific detail views with inline editing for
 * governance metadata. Supports:
 *   - Endpoint details (with parameters/responses tabs)
 *   - Schema details (with properties table)
 *   - Security scheme details
 *   - Server details
 *   - API-level details (when no child entity selected)
 */
import React, { useState, useCallback } from 'react';
import {
  Box, Typography, Paper, Chip, Divider, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  alpha, Tooltip, Stack, Alert, Snackbar,
} from '@mui/material';
import {
  InfoOutlined, WarningAmber, LinkOutlined,
} from '@mui/icons-material';
import {
  MethodBadge, SensitivityChip, StatusChip, InlineEditField,
  EntityTypeIcon, getEntityLabel,
} from './shared';
import type { EntityType } from './shared';
import type { SelectedEntity } from './EntityNavigator';
import type {
  GovernedEndpoint, GovernedParameter, GovernedResponse,
  GovernedRequestBody, GovernedSchema, GovernedSchemaProperty,
  GovernedSecurityScheme, GovernedServer, FullAPIDetails,
} from '@/services/governanceService';
import { useUpdateGovernanceEntity } from '@/hooks/useGovernance';

// ─── Props ─────────────────────────────────────────────────────

interface EntityDetailPanelProps {
  selected: SelectedEntity | null;
  apiDetails: FullAPIDetails | null;
  /** Navigate to a schema by its schema_id (used for $ref cross-links). */
  onNavigateToSchema?: ((schemaId: string) => void) | undefined;
}

// ─── Main Component ────────────────────────────────────────────

export const EntityDetailPanel: React.FC<EntityDetailPanelProps> = ({ selected, apiDetails, onNavigateToSchema }) => {
  const mutations = useUpdateGovernanceEntity();
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  const showSuccess = (msg: string) => setSnackbar({ open: true, message: msg, severity: 'success' });
  const showError = (msg: string) => setSnackbar({ open: true, message: msg, severity: 'error' });

  if (!selected || !apiDetails) {
    return <EmptyState apiDetails={apiDetails} />;
  }

  // Find the entity data from apiDetails
  const entity = findEntity(selected, apiDetails);
  if (!entity) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <WarningAmber sx={{ fontSize: 48, color: 'warning.main', mb: 2 }} />
        <Typography color="text.secondary">Entity not found</Typography>
      </Box>
    );
  }

  // Route to the correct detail renderer
  switch (selected.type) {
    case 'endpoint':
      return (
        <EndpointDetail
          endpoint={entity as GovernedEndpoint}
          mutations={mutations}
          onSuccess={showSuccess}
          onError={showError}
          snackbar={snackbar}
          setSnackbar={setSnackbar}
        />
      );
    case 'schema':
      return (
        <SchemaDetail
          schema={entity as GovernedSchema}
          allSchemas={apiDetails.schemas ?? []}
          mutations={mutations}
          onSuccess={showSuccess}
          onError={showError}
          onNavigateToSchema={onNavigateToSchema}
          snackbar={snackbar}
          setSnackbar={setSnackbar}
        />
      );
    case 'security_scheme':
      return (
        <SecuritySchemeDetail
          scheme={entity as GovernedSecurityScheme}
          mutations={mutations}
          onSuccess={showSuccess}
          onError={showError}
          snackbar={snackbar}
          setSnackbar={setSnackbar}
        />
      );
    case 'server':
      return (
        <ServerDetail server={entity as GovernedServer} snackbar={snackbar} setSnackbar={setSnackbar} />
      );
    default:
      return null;
  }
};

// ════════════════════════════════════════════════════════════════
// Empty State
// ════════════════════════════════════════════════════════════════

const EmptyState: React.FC<{ apiDetails: FullAPIDetails | null }> = ({ apiDetails }) => (
  <Box
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      p: 4,
    }}
  >
    <InfoOutlined sx={{ fontSize: 56, color: 'text.disabled' }} />
    <Typography variant="h6" color="text.secondary">
      {apiDetails ? 'Select an entity from the navigator' : 'Select an API to begin'}
    </Typography>
    <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={400}>
      {apiDetails
        ? 'Click on any endpoint, schema, security scheme, or server in the left panel to view and edit its governance metadata.'
        : 'Choose an API from the dropdown above to explore its structure.'}
    </Typography>
  </Box>
);

// ════════════════════════════════════════════════════════════════
// Endpoint Detail
// ════════════════════════════════════════════════════════════════

const EndpointDetail: React.FC<{
  endpoint: GovernedEndpoint;
  mutations: ReturnType<typeof useUpdateGovernanceEntity>;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  snackbar: any;
  setSnackbar: any;
}> = ({ endpoint, mutations, onSuccess, onError, snackbar, setSnackbar }) => {
  const [tab, setTab] = useState(0);

  const handleUpdate = useCallback((field: string, value: string) => {
    mutations.updateEndpoint.mutate(
      { id: endpoint.endpoint_id, updates: { [field]: value } },
      { onSuccess: () => onSuccess(`${field} updated`), onError: (e) => onError(String(e)) },
    );
  }, [endpoint.endpoint_id, mutations, onSuccess, onError]);

  const params = endpoint.parameters ?? [];
  const responses = endpoint.responses ?? [];
  const requestBodies = endpoint.request_bodies ?? [];

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <MethodBadge method={endpoint.http_method} size="medium" />
          <Typography
            variant="h6"
            sx={{
              fontFamily: '"JetBrains Mono", "Fira Code", monospace',
              fontWeight: 600,
              fontSize: '1.05rem',
              wordBreak: 'break-all',
            }}
          >
            {endpoint.path}
          </Typography>
          {endpoint.deprecated && (
            <Chip label="Deprecated" size="small" color="warning" sx={{ fontWeight: 600 }} />
          )}
        </Box>

        {endpoint.summary && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {endpoint.summary}
          </Typography>
        )}

        {endpoint.tags && endpoint.tags.length > 0 && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}>
            {endpoint.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
            ))}
          </Stack>
        )}
      </Box>

      <Divider />

      {/* Governance Fields */}
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          GOVERNANCE
        </Typography>
        <InlineEditField
          label="Business Name"
          value={endpoint.business_name ?? ''}
          placeholder="Set a business-friendly name..."
          onSave={(v) => handleUpdate('business_name', v)}
        />
        <InlineEditField
          label="Business Description"
          value={endpoint.business_description ?? ''}
          placeholder="Describe this endpoint for business users..."
          onSave={(v) => handleUpdate('business_description', v)}
          multiline
        />
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <StatusChip status={endpoint.lifecycle_status ?? 'active'} />
          {endpoint.visibility && (
            <Chip label={endpoint.visibility} size="small" variant="outlined" sx={{ fontSize: '0.75rem' }} />
          )}
        </Stack>
      </Box>

      <Divider />

      {/* Tabs: Parameters | Responses | Request Body */}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3, minHeight: 40 }}>
        <Tab label={`Parameters (${params.length})`} sx={{ minHeight: 40, fontSize: '0.8rem', textTransform: 'none' }} />
        <Tab label={`Responses (${responses.length})`} sx={{ minHeight: 40, fontSize: '0.8rem', textTransform: 'none' }} />
        {requestBodies.length > 0 && (
          <Tab label={`Request Body (${requestBodies.length})`} sx={{ minHeight: 40, fontSize: '0.8rem', textTransform: 'none' }} />
        )}
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 1 }}>
        {tab === 0 && <ParametersTable parameters={params} />}
        {tab === 1 && <ResponsesTable responses={responses} />}
        {tab === 2 && requestBodies.length > 0 && <RequestBodiesTable requestBodies={requestBodies} />}
      </Box>

      <FeedbackSnackbar snackbar={snackbar} setSnackbar={setSnackbar} />
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// Schema Detail
// ════════════════════════════════════════════════════════════════

const SchemaDetail: React.FC<{
  schema: GovernedSchema;
  allSchemas?: GovernedSchema[];
  mutations: ReturnType<typeof useUpdateGovernanceEntity>;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onNavigateToSchema?: ((schemaId: string) => void) | undefined;
  snackbar: any;
  setSnackbar: any;
}> = ({ schema, allSchemas, mutations, onSuccess, onError, onNavigateToSchema, snackbar, setSnackbar }) => {
  const handleUpdate = useCallback((field: string, value: string) => {
    mutations.updateSchema.mutate(
      { id: schema.schema_id, updates: { [field]: value } },
      { onSuccess: () => onSuccess(`${field} updated`), onError: (e) => onError(String(e)) },
    );
  }, [schema.schema_id, mutations, onSuccess, onError]);

  const properties = schema.properties_list ?? [];

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <EntityTypeIcon type="schema" size={24} />
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.05rem' }}>
            {schema.schema_name}
          </Typography>
          {schema.schema_type && (
            <Chip label={schema.schema_type} size="small" variant="outlined" sx={{ fontSize: '0.7rem' }} />
          )}
        </Box>
        {schema.description && (
          <Typography variant="body2" color="text.secondary">{schema.description}</Typography>
        )}
        {schema.composition_type && (
          <Chip
            label={`${schema.composition_type} composition`}
            size="small"
            color="info"
            variant="outlined"
            sx={{ mt: 1, fontSize: '0.7rem' }}
          />
        )}
      </Box>

      <Divider />

      {/* Governance Fields */}
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          GOVERNANCE
        </Typography>
        <InlineEditField
          label="Business Name"
          value={schema.business_name ?? ''}
          placeholder="Set a business-friendly name..."
          onSave={(v) => handleUpdate('business_name', v)}
        />
        <InlineEditField
          label="Business Description"
          value={schema.business_description ?? ''}
          placeholder="Describe this data model for business users..."
          onSave={(v) => handleUpdate('business_description', v)}
          multiline
        />
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          {schema.sensitivity && <SensitivityChip sensitivity={schema.sensitivity} />}
          {schema.lifecycle_status && <StatusChip status={schema.lifecycle_status} />}
        </Stack>
      </Box>

      <Divider />

      {/* Properties Table */}
      <Box sx={{ px: 3, py: 1.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
          Properties ({properties.length})
        </Typography>
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto', px: 1 }}>
        <PropertiesTable properties={properties} schemas={allSchemas} onNavigateToSchema={onNavigateToSchema} />
      </Box>

      <FeedbackSnackbar snackbar={snackbar} setSnackbar={setSnackbar} />
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// Security Scheme Detail
// ════════════════════════════════════════════════════════════════

const SecuritySchemeDetail: React.FC<{
  scheme: GovernedSecurityScheme;
  mutations: ReturnType<typeof useUpdateGovernanceEntity>;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  snackbar: any;
  setSnackbar: any;
}> = ({ scheme, mutations, onSuccess, onError, snackbar, setSnackbar }) => {
  const handleUpdate = useCallback((field: string, value: string) => {
    mutations.updateSecurityScheme.mutate(
      { id: scheme.security_scheme_id, updates: { [field]: value } },
      { onSuccess: () => onSuccess(`${field} updated`), onError: (e) => onError(String(e)) },
    );
  }, [scheme.security_scheme_id, mutations, onSuccess, onError]);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <EntityTypeIcon type="security_scheme" size={24} />
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.05rem' }}>
            {scheme.scheme_name}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          GOVERNANCE
        </Typography>
        <InlineEditField
          label="Business Name"
          value={scheme.business_name ?? ''}
          placeholder="Set a business-friendly name..."
          onSave={(v) => handleUpdate('business_name', v)}
        />
        <InlineEditField
          label="Business Description"
          value={scheme.business_description ?? ''}
          placeholder="Describe this security scheme..."
          onSave={(v) => handleUpdate('business_description', v)}
          multiline
        />
      </Box>

      <Divider />

      {/* Spec Details */}
      <Box sx={{ px: 3, py: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          SPECIFICATION
        </Typography>
        <DetailRow label="Type" value={scheme.type} />
        {scheme.scheme && <DetailRow label="Scheme" value={scheme.scheme} />}
        {scheme.name && <DetailRow label="Name" value={scheme.name} />}
        {scheme.location && <DetailRow label="In" value={scheme.location} />}
        {scheme.bearer_format && <DetailRow label="Bearer Format" value={scheme.bearer_format} />}
        {scheme.open_id_connect_url && <DetailRow label="OpenID URL" value={scheme.open_id_connect_url} />}
      </Box>

      <FeedbackSnackbar snackbar={snackbar} setSnackbar={setSnackbar} />
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// Server Detail
// ════════════════════════════════════════════════════════════════

const ServerDetail: React.FC<{
  server: GovernedServer;
  snackbar: any;
  setSnackbar: any;
}> = ({ server, snackbar, setSnackbar }) => (
  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    <Box sx={{ px: 3, pt: 3, pb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
        <EntityTypeIcon type="server" size={24} />
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.05rem' }}>
          Server
        </Typography>
        {server.environment && (
          <Chip label={server.environment} size="small" color="info" variant="outlined" sx={{ fontSize: '0.7rem' }} />
        )}
      </Box>
    </Box>

    <Divider />

    <Box sx={{ px: 3, py: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em' }}>
        SPECIFICATION
      </Typography>
      <DetailRow label="URL" value={server.url} mono />
      {server.description && <DetailRow label="Description" value={server.description} />}
      {server.environment && <DetailRow label="Environment" value={server.environment} />}
    </Box>

    <FeedbackSnackbar snackbar={snackbar} setSnackbar={setSnackbar} />
  </Box>
);

// ════════════════════════════════════════════════════════════════
// Sub-tables
// ════════════════════════════════════════════════════════════════

const ParametersTable: React.FC<{ parameters: GovernedParameter[] }> = ({ parameters }) => {
  if (parameters.length === 0) {
    return <EmptySubSection text="No parameters defined" />;
  }

  return (
    <TableContainer>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <StyledHeaderCell>Name</StyledHeaderCell>
            <StyledHeaderCell>In</StyledHeaderCell>
            <StyledHeaderCell>Type</StyledHeaderCell>
            <StyledHeaderCell>Required</StyledHeaderCell>
            <StyledHeaderCell>Sensitivity</StyledHeaderCell>
            <StyledHeaderCell>Description</StyledHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {parameters.map((p) => (
            <TableRow key={p.parameter_id} hover>
              <TableCell>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.8rem' }}>
                  {p.name}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={p.location}
                  size="small"
                  variant="outlined"
                  color={p.location === 'path' ? 'secondary' : p.location === 'query' ? 'info' : 'default'}
                  sx={{ fontSize: '0.7rem', fontWeight: 500 }}
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'info.main' }}>
                  {p.data_type || '—'}
                </Typography>
              </TableCell>
              <TableCell sx={{ textAlign: 'center' }}>
                {p.required ? (
                  <Chip label="Yes" size="small" color="primary" sx={{ fontSize: '0.65rem', height: 20 }} />
                ) : (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
              <TableCell>
                <SensitivityChip sensitivity={p.sensitivity ?? 'standard'} />
              </TableCell>
              <TableCell>
                <Tooltip title={p.description || ''} arrow>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 200, fontSize: '0.75rem', color: 'text.secondary' }}>
                    {p.description || '—'}
                  </Typography>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const ResponsesTable: React.FC<{ responses: GovernedResponse[] }> = ({ responses }) => {
  if (responses.length === 0) {
    return <EmptySubSection text="No responses defined" />;
  }

  return (
    <TableContainer>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <StyledHeaderCell>Status</StyledHeaderCell>
            <StyledHeaderCell>Description</StyledHeaderCell>
            <StyledHeaderCell>Content Types</StyledHeaderCell>
            <StyledHeaderCell>Schema Refs</StyledHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {responses.map((r) => (
            <TableRow key={r.response_id} hover>
              <TableCell>
                <Chip
                  label={r.status_code}
                  size="small"
                  color={
                    r.status_code.startsWith('2') ? 'success' :
                    r.status_code.startsWith('4') ? 'warning' :
                    r.status_code.startsWith('5') ? 'error' : 'default'
                  }
                  sx={{ fontWeight: 700, fontSize: '0.75rem', minWidth: 44 }}
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                  {r.description || '—'}
                </Typography>
              </TableCell>
              <TableCell>
                {(r.content_types ?? []).map((ct) => (
                  <Chip key={ct} label={ct} size="small" variant="outlined" sx={{ mr: 0.5, fontSize: '0.65rem' }} />
                ))}
                {(!r.content_types || r.content_types.length === 0) && (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
              <TableCell>
                {(r.schema_refs ?? []).map((ref) => (
                  <Chip key={ref} label={ref} size="small" color="info" variant="outlined" sx={{ mr: 0.5, fontSize: '0.65rem' }} />
                ))}
                {(!r.schema_refs || r.schema_refs.length === 0) && (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const RequestBodiesTable: React.FC<{ requestBodies: GovernedRequestBody[] }> = ({ requestBodies }) => {
  if (requestBodies.length === 0) {
    return <EmptySubSection text="No request body defined" />;
  }

  return (
    <TableContainer>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <StyledHeaderCell>Required</StyledHeaderCell>
            <StyledHeaderCell>Content Types</StyledHeaderCell>
            <StyledHeaderCell>Schema Refs</StyledHeaderCell>
            <StyledHeaderCell>Description</StyledHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {requestBodies.map((rb) => (
            <TableRow key={rb.request_body_id} hover>
              <TableCell>
                {rb.required ? (
                  <Chip label="Yes" size="small" color="primary" sx={{ fontSize: '0.65rem', height: 20 }} />
                ) : (
                  <Typography variant="caption" color="text.disabled">Optional</Typography>
                )}
              </TableCell>
              <TableCell>
                {(rb.content_types ?? []).map((ct) => (
                  <Chip key={ct} label={ct} size="small" variant="outlined" sx={{ mr: 0.5, fontSize: '0.65rem' }} />
                ))}
              </TableCell>
              <TableCell>
                {(rb.schema_refs ?? []).map((ref) => (
                  <Chip key={ref} label={ref} size="small" color="info" variant="outlined" sx={{ mr: 0.5, fontSize: '0.65rem' }} />
                ))}
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{rb.description || '—'}</Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const PropertiesTable: React.FC<{
  properties: GovernedSchemaProperty[];
  schemas?: GovernedSchema[] | undefined;
  onNavigateToSchema?: ((schemaId: string) => void) | undefined;
}> = ({ properties, schemas, onNavigateToSchema }) => {
  if (properties.length === 0) {
    return <EmptySubSection text="No properties defined" />;
  }

  /** Resolve a schema_id to its display name. */
  const schemaDisplayName = (schemaId: string): string => {
    const match = schemas?.find((s) => s.schema_id === schemaId);
    if (match) return match.schema_name;
    // Fallback: extract last segment from the ID (e.g. "api::OrderSummary" → "OrderSummary")
    const parts = schemaId.split('::');
    return parts[parts.length - 1] ?? schemaId;
  };

  /** Render a clickable schema-ref chip. */
  const SchemaRefLink: React.FC<{ schemaId: string; prefix?: string }> = ({ schemaId, prefix }) => {
    const name = schemaDisplayName(schemaId);
    if (onNavigateToSchema) {
      return (
        <Chip
          icon={<LinkOutlined sx={{ fontSize: 14 }} />}
          label={prefix ? `${prefix} → ${name}` : name}
          size="small"
          variant="outlined"
          color="secondary"
          clickable
          onClick={() => onNavigateToSchema(schemaId)}
          sx={{ fontSize: '0.7rem', height: 22, ml: 0.5 }}
        />
      );
    }
    return (
      <Chip
        label={prefix ? `${prefix} → ${name}` : `→ ${name}`}
        size="small"
        variant="outlined"
        sx={{ fontSize: '0.7rem', height: 22, ml: 0.5, color: 'text.secondary' }}
      />
    );
  };

  // Sort by depth then name
  const sorted = [...properties].sort((a, b) => {
    const depth = (a.nesting_depth ?? 0) - (b.nesting_depth ?? 0);
    if (depth !== 0) return depth;
    return a.property_name.localeCompare(b.property_name);
  });

  return (
    <TableContainer>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <StyledHeaderCell>Property</StyledHeaderCell>
            <StyledHeaderCell>Type</StyledHeaderCell>
            <StyledHeaderCell>Required</StyledHeaderCell>
            <StyledHeaderCell>Sensitivity</StyledHeaderCell>
            <StyledHeaderCell>PII</StyledHeaderCell>
            <StyledHeaderCell>Description</StyledHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((p) => (
            <TableRow key={p.property_id} hover>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {/* Indent for nested properties */}
                  {(p.nesting_depth ?? 0) > 0 && (
                    <Box sx={{ width: (p.nesting_depth ?? 0) * 16, flexShrink: 0 }} />
                  )}
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.8rem' }}>
                    {p.property_name}
                  </Typography>
                </Box>
                {p.business_name && (
                  <Typography variant="caption" color="text.secondary" sx={{ pl: (p.nesting_depth ?? 0) * 2 + 0.5, display: 'block', fontSize: '0.65rem' }}>
                    {p.business_name}
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'info.main' }}>
                    {p.data_type || '—'}{p.format ? ` (${p.format})` : ''}
                  </Typography>
                  {/* Array element ref link */}
                  {p.data_type === 'array' && p.items_ref_schema_id && (
                    <SchemaRefLink schemaId={p.items_ref_schema_id} prefix="array" />
                  )}
                  {/* Direct $ref link (non-array object ref) */}
                  {p.data_type !== 'array' && p.ref_schema_id && (
                    <SchemaRefLink schemaId={p.ref_schema_id} />
                  )}
                </Box>
              </TableCell>
              <TableCell sx={{ textAlign: 'center' }}>
                {p.required ? (
                  <Chip label="Yes" size="small" color="primary" sx={{ fontSize: '0.65rem', height: 20 }} />
                ) : (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
              <TableCell>
                <SensitivityChip sensitivity={p.sensitivity ?? 'standard'} />
              </TableCell>
              <TableCell sx={{ textAlign: 'center' }}>
                {p.pii_flag ? (
                  <Chip label="PII" size="small" color="warning" sx={{ fontSize: '0.65rem', height: 20, fontWeight: 700 }} />
                ) : (
                  <Typography variant="caption" color="text.disabled">—</Typography>
                )}
              </TableCell>
              <TableCell>
                <Tooltip title={p.description || ''} arrow>
                  <Typography variant="body2" noWrap sx={{ maxWidth: 200, fontSize: '0.75rem', color: 'text.secondary' }}>
                    {p.description || '—'}
                  </Typography>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// ════════════════════════════════════════════════════════════════
// Shared Helpers
// ════════════════════════════════════════════════════════════════

/** Find entity data from the full API details structure. */
function findEntity(selected: SelectedEntity, apiDetails: FullAPIDetails): any | null {
  switch (selected.type) {
    case 'endpoint':
      return apiDetails.endpoints.find((e) => e.endpoint_id === selected.id) ?? null;
    case 'schema':
      return apiDetails.schemas.find((s) => s.schema_id === selected.id) ?? null;
    case 'security_scheme':
      return apiDetails.security_schemes.find((s) => s.security_scheme_id === selected.id) ?? null;
    case 'server':
      return apiDetails.servers.find((s) => s.server_id === selected.id) ?? null;
    default:
      return null;
  }
}

const DetailRow: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
    <Typography variant="body2" color="text.secondary" sx={{ minWidth: 120, fontWeight: 600, fontSize: '0.8rem' }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        wordBreak: 'break-all',
        fontSize: '0.8rem',
        ...(mono ? { fontFamily: 'monospace' } : {}),
      }}
    >
      {value}
    </Typography>
  </Box>
);

const EmptySubSection: React.FC<{ text: string }> = ({ text }) => (
  <Box sx={{ py: 4, textAlign: 'center' }}>
    <Typography variant="body2" color="text.disabled" fontStyle="italic">{text}</Typography>
  </Box>
);

const StyledHeaderCell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TableCell
    sx={{
      fontWeight: 700,
      fontSize: '0.72rem',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      backgroundColor: (t) => alpha(t.palette.primary.main, 0.06),
      borderBottom: (t) => `2px solid ${t.palette.primary.main}`,
      py: 1,
    }}
  >
    {children}
  </TableCell>
);

const FeedbackSnackbar: React.FC<{ snackbar: any; setSnackbar: any }> = ({ snackbar, setSnackbar }) => (
  <Snackbar
    open={snackbar.open}
    autoHideDuration={3000}
    onClose={() => setSnackbar((p: any) => ({ ...p, open: false }))}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
  >
    <Alert
      onClose={() => setSnackbar((p: any) => ({ ...p, open: false }))}
      severity={snackbar.severity}
      variant="filled"
      sx={{ width: '100%' }}
    >
      {snackbar.message}
    </Alert>
  </Snackbar>
);

export default EntityDetailPanel;
