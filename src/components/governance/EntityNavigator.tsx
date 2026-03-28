/**
 * EntityNavigator — Left sidebar for the Governance Explorer.
 *
 * Shows a collapsible, categorized list of API entities:
 *   Endpoints  — color-coded HTTP method badges + path
 *   Schemas    — data model names
 *   Security   — security scheme names
 *   Servers    — server URLs
 *
 * Selecting an item notifies the parent via `onSelect`.
 */
import React, { useState, useMemo } from 'react';
import {
  Box, List, ListItemButton, ListItemText, Collapse,
  Typography, Divider, TextField, InputAdornment, alpha,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import {
  MethodBadge, SectionHeader, PathDisplay, EntityTypeIcon,
} from './shared';
import type { EntityType } from './shared';
import type {
  GovernedEndpoint, GovernedSchema,
  GovernedSecurityScheme, GovernedServer,
} from '@/services/governanceService';

// ─── Types ─────────────────────────────────────────────────────

export interface SelectedEntity {
  type: EntityType;
  id: string;
  /** Reference to the data object for quick access. */
  data?: any;
}

interface EntityNavigatorProps {
  endpoints: GovernedEndpoint[];
  schemas: GovernedSchema[];
  securitySchemes: GovernedSecurityScheme[];
  servers: GovernedServer[];
  selected: SelectedEntity | null;
  onSelect: (entity: SelectedEntity) => void;
}

// ─── Component ─────────────────────────────────────────────────

export const EntityNavigator: React.FC<EntityNavigatorProps> = ({
  endpoints, schemas, securitySchemes, servers, selected, onSelect,
}) => {
  // Section expand state
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    endpoints: true,
    schemas: true,
    security: false,
    servers: false,
  });

  const [filter, setFilter] = useState('');

  const toggle = (section: string) =>
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));

  // Filter entities by search text
  const q = filter.toLowerCase().trim();

  const filteredEndpoints = useMemo(() => {
    if (!q) return endpoints;
    return endpoints.filter(
      (ep) =>
        ep.path.toLowerCase().includes(q) ||
        ep.http_method.toLowerCase().includes(q) ||
        ep.summary?.toLowerCase().includes(q) ||
        ep.business_name?.toLowerCase().includes(q) ||
        ep.operation_id?.toLowerCase().includes(q),
    );
  }, [endpoints, q]);

  const filteredSchemas = useMemo(() => {
    if (!q) return schemas;
    return schemas.filter(
      (s) =>
        s.schema_name.toLowerCase().includes(q) ||
        s.business_name?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q),
    );
  }, [schemas, q]);

  const filteredSecurity = useMemo(() => {
    if (!q) return securitySchemes;
    return securitySchemes.filter(
      (s) =>
        s.scheme_name.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q) ||
        s.business_name?.toLowerCase().includes(q),
    );
  }, [securitySchemes, q]);

  const filteredServers = useMemo(() => {
    if (!q) return servers;
    return servers.filter(
      (s) =>
        s.url.toLowerCase().includes(q) ||
        s.environment?.toLowerCase().includes(q) ||
        s.business_name?.toLowerCase().includes(q),
    );
  }, [servers, q]);

  const isSelected = (type: EntityType, id: string) =>
    selected?.type === type && selected?.id === id;

  // Sort endpoints by path then method
  const sortedEndpoints = useMemo(() => {
    const methodOrder: Record<string, number> = { GET: 0, POST: 1, PUT: 2, PATCH: 3, DELETE: 4 };
    return [...filteredEndpoints].sort((a, b) => {
      const pathCmp = a.path.localeCompare(b.path);
      if (pathCmp !== 0) return pathCmp;
      return (methodOrder[a.http_method] ?? 5) - (methodOrder[b.http_method] ?? 5);
    });
  }, [filteredEndpoints]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        borderRight: (t) => `1px solid ${t.palette.divider}`,
      }}
    >
      {/* Search */}
      <Box sx={{ px: 1.5, pt: 1.5, pb: 1 }}>
        <TextField
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter entities..."
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: '0.8rem',
              borderRadius: 2,
            },
          }}
        />
      </Box>

      <Divider />

      {/* Scrollable list */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* ── Endpoints ──────────────────────────────────── */}
        <SectionHeader
          label="Endpoints"
          count={filteredEndpoints.length}
          expanded={!!expandedSections.endpoints}
          onToggle={() => toggle('endpoints')}
          icon={<EntityTypeIcon type="endpoint" size={16} />}
        />
        <Collapse in={!!expandedSections.endpoints} timeout="auto" unmountOnExit>
          <List dense disablePadding>
            {sortedEndpoints.map((ep) => (
              <ListItemButton
                key={ep.endpoint_id}
                selected={isSelected('endpoint', ep.endpoint_id)}
                onClick={() => onSelect({ type: 'endpoint', id: ep.endpoint_id, data: ep })}
                sx={{
                  pl: 2.5,
                  py: 0.6,
                  gap: 1,
                  '&.Mui-selected': {
                    backgroundColor: (t) => alpha(t.palette.primary.main, 0.1),
                    borderRight: (t) => `3px solid ${t.palette.primary.main}`,
                  },
                }}
              >
                <MethodBadge method={ep.http_method} />
                <ListItemText
                  primary={<PathDisplay path={ep.path} maxLength={28} />}
                  secondary={ep.business_name || ep.summary || null}
                  secondaryTypographyProps={{ noWrap: true, fontSize: '0.7rem' }}
                  sx={{ my: 0.2 }}
                />
                {ep.deprecated && (
                  <Typography variant="caption" sx={{ color: 'warning.main', fontSize: '0.6rem', fontWeight: 700 }}>
                    DEP
                  </Typography>
                )}
              </ListItemButton>
            ))}
            {filteredEndpoints.length === 0 && (
              <Typography variant="caption" color="text.disabled" sx={{ pl: 3, py: 1, display: 'block' }}>
                No endpoints found
              </Typography>
            )}
          </List>
        </Collapse>

        <Divider sx={{ mx: 1 }} />

        {/* ── Schemas ────────────────────────────────────── */}
        <SectionHeader
          label="Schemas"
          count={filteredSchemas.length}
          expanded={!!expandedSections.schemas}
          onToggle={() => toggle('schemas')}
          icon={<EntityTypeIcon type="schema" size={16} />}
        />
        <Collapse in={!!expandedSections.schemas} timeout="auto" unmountOnExit>
          <List dense disablePadding>
            {filteredSchemas.map((s) => (
              <ListItemButton
                key={s.schema_id}
                selected={isSelected('schema', s.schema_id)}
                onClick={() => onSelect({ type: 'schema', id: s.schema_id, data: s })}
                sx={{
                  pl: 2.5,
                  py: 0.6,
                  gap: 1,
                  '&.Mui-selected': {
                    backgroundColor: (t) => alpha(t.palette.primary.main, 0.1),
                    borderRight: (t) => `3px solid ${t.palette.primary.main}`,
                  },
                }}
              >
                <EntityTypeIcon type="schema" size={16} color="secondary" />
                <ListItemText
                  primary={s.schema_name}
                  secondary={s.business_name || s.schema_type || null}
                  primaryTypographyProps={{ fontSize: '0.82rem', fontWeight: 500 }}
                  secondaryTypographyProps={{ noWrap: true, fontSize: '0.7rem' }}
                  sx={{ my: 0.2 }}
                />
                {s.properties_list && s.properties_list.length > 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                    {s.properties_list.length}p
                  </Typography>
                )}
              </ListItemButton>
            ))}
            {filteredSchemas.length === 0 && (
              <Typography variant="caption" color="text.disabled" sx={{ pl: 3, py: 1, display: 'block' }}>
                No schemas found
              </Typography>
            )}
          </List>
        </Collapse>

        <Divider sx={{ mx: 1 }} />

        {/* ── Security Schemes ───────────────────────────── */}
        <SectionHeader
          label="Security"
          count={filteredSecurity.length}
          expanded={!!expandedSections.security}
          onToggle={() => toggle('security')}
          icon={<EntityTypeIcon type="security_scheme" size={16} />}
        />
        <Collapse in={!!expandedSections.security} timeout="auto" unmountOnExit>
          <List dense disablePadding>
            {filteredSecurity.map((s) => (
              <ListItemButton
                key={s.security_scheme_id}
                selected={isSelected('security_scheme', s.security_scheme_id)}
                onClick={() => onSelect({ type: 'security_scheme', id: s.security_scheme_id, data: s })}
                sx={{
                  pl: 2.5,
                  py: 0.6,
                  gap: 1,
                  '&.Mui-selected': {
                    backgroundColor: (t) => alpha(t.palette.primary.main, 0.1),
                    borderRight: (t) => `3px solid ${t.palette.primary.main}`,
                  },
                }}
              >
                <EntityTypeIcon type="security_scheme" size={16} color="#d97706" />
                <ListItemText
                  primary={s.scheme_name}
                  secondary={s.type}
                  primaryTypographyProps={{ fontSize: '0.82rem', fontWeight: 500 }}
                  secondaryTypographyProps={{ fontSize: '0.7rem' }}
                  sx={{ my: 0.2 }}
                />
              </ListItemButton>
            ))}
          </List>
        </Collapse>

        <Divider sx={{ mx: 1 }} />

        {/* ── Servers ────────────────────────────────────── */}
        <SectionHeader
          label="Servers"
          count={filteredServers.length}
          expanded={!!expandedSections.servers}
          onToggle={() => toggle('servers')}
          icon={<EntityTypeIcon type="server" size={16} />}
        />
        <Collapse in={!!expandedSections.servers} timeout="auto" unmountOnExit>
          <List dense disablePadding>
            {filteredServers.map((s) => (
              <ListItemButton
                key={s.server_id}
                selected={isSelected('server', s.server_id)}
                onClick={() => onSelect({ type: 'server', id: s.server_id, data: s })}
                sx={{
                  pl: 2.5,
                  py: 0.6,
                  gap: 1,
                  '&.Mui-selected': {
                    backgroundColor: (t) => alpha(t.palette.primary.main, 0.1),
                    borderRight: (t) => `3px solid ${t.palette.primary.main}`,
                  },
                }}
              >
                <EntityTypeIcon type="server" size={16} color="#0891b2" />
                <ListItemText
                  primary={s.url}
                  secondary={s.environment || s.description || null}
                  primaryTypographyProps={{ fontSize: '0.78rem', fontFamily: 'monospace' }}
                  secondaryTypographyProps={{ fontSize: '0.7rem' }}
                  sx={{ my: 0.2 }}
                />
              </ListItemButton>
            ))}
          </List>
        </Collapse>
      </Box>
    </Box>
  );
};

export default EntityNavigator;
