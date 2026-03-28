/**
 * GovernanceExplorer — Main page for API Governance.
 *
 * Three-zone layout:
 *   Top     — API selector dropdown + statistics chips
 *   Left    — EntityNavigator with collapsible entity lists
 *   Right   — EntityDetailPanel for viewing/editing governance metadata
 *
 * Data flow:
 *   1. List APIs via governance API
 *   2. When API selected → load full details via catalog API
 *   3. Navigator shows entities, Detail panel shows selected entity
 *   4. Inline edits call governance PUT endpoints + invalidate cache
 */
import React, { useState, useMemo, useCallback } from 'react';
import {
  Box, Typography, Paper, Select, MenuItem, FormControl,
  InputLabel, Chip, CircularProgress, Alert, Skeleton,
  alpha, Stack, Divider, IconButton, Tooltip,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import {
  RefreshOutlined, ApiOutlined, StorageOutlined,
  SecurityOutlined, DnsOutlined, HubOutlined,
} from '@mui/icons-material';
import { useGovernanceApis, useFullApiDetails, useGovernanceStatistics } from '@/hooks/useGovernance';
import { EntityNavigator } from './EntityNavigator';
import { EntityDetailPanel } from './EntityDetailPanel';
import type { SelectedEntity } from './EntityNavigator';
import type { GovernedAPI, FullAPIDetails } from '@/services/governanceService';

// ════════════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════════════

export const GovernanceExplorer: React.FC = () => {
  // ── State ────────────────────────────────────────────────────
  const [selectedApiId, setSelectedApiId] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<SelectedEntity | null>(null);

  // ── Data fetching ────────────────────────────────────────────
  const { data: apisData, isLoading: apisLoading, error: apisError, refetch: refetchApis } = useGovernanceApis();
  const { data: apiDetails, isLoading: detailsLoading, error: detailsError, refetch: refetchDetails } = useFullApiDetails(selectedApiId);
  const { data: statistics, isLoading: statsLoading } = useGovernanceStatistics();

  // ── Derived ──────────────────────────────────────────────────
  const apis: GovernedAPI[] = useMemo(() => {
    if (!apisData) return [];
    // Handle both { apis: [...] } and direct array formats
    if (Array.isArray(apisData)) return apisData;
    if (apisData.apis && Array.isArray(apisData.apis)) return apisData.apis;
    return [];
  }, [apisData]);

  const details: FullAPIDetails | null = useMemo(() => {
    if (!apiDetails) return null;
    return apiDetails as FullAPIDetails;
  }, [apiDetails]);

  // ── Handlers ─────────────────────────────────────────────────
  const handleApiChange = useCallback((event: SelectChangeEvent<string>) => {
    const id = event.target.value;
    setSelectedApiId(id || null);
    setSelectedEntity(null); // Reset entity selection when API changes
  }, []);

  const handleEntitySelect = useCallback((entity: SelectedEntity) => {
    setSelectedEntity(entity);
  }, []);

  const handleRefresh = useCallback(() => {
    refetchApis();
    if (selectedApiId) refetchDetails();
  }, [refetchApis, refetchDetails, selectedApiId]);

  // Auto-select first API if none selected and APIs arrive
  React.useEffect(() => {
    if (!selectedApiId && apis.length > 0 && apis[0]) {
      setSelectedApiId(apis[0].api_id);
    }
  }, [apis, selectedApiId]);

  // ── Error state ──────────────────────────────────────────────
  if (apisError) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load governance APIs. Make sure the backend is running.
        </Alert>
        <Typography variant="body2" color="text.secondary">
          {String(apisError)}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      {/* ═══ Top Bar: API Selector + Stats ═══ */}
      <Paper
        elevation={0}
        sx={{
          px: 3,
          py: 2,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: (t) => alpha(t.palette.primary.main, 0.02),
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {/* Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1 }}>
            <HubOutlined sx={{ color: 'primary.main', fontSize: 24 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
              API Governance
            </Typography>
          </Box>

          {/* API Selector */}
          <FormControl size="small" sx={{ minWidth: 280, flex: '0 1 320px' }}>
            <InputLabel id="api-select-label">API</InputLabel>
            <Select
              labelId="api-select-label"
              value={selectedApiId ?? ''}
              onChange={handleApiChange}
              label="API"
              displayEmpty
              disabled={apisLoading}
              sx={{ bgcolor: 'background.paper' }}
            >
              {apisLoading && (
                <MenuItem value="" disabled>
                  <CircularProgress size={16} sx={{ mr: 1 }} /> Loading APIs...
                </MenuItem>
              )}
              {apis.map((api) => (
                <MenuItem key={api.api_id} value={api.api_id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                    <ApiOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {api.title || api.business_name || api.api_id}
                    </Typography>
                    {api.version && (
                      <Chip label={`v${api.version}`} size="small" variant="outlined" sx={{ ml: 'auto', fontSize: '0.65rem', height: 20 }} />
                    )}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Statistics Chips */}
          <Stack direction="row" spacing={0.5} sx={{ ml: 'auto' }}>
            {statsLoading ? (
              <Skeleton width={200} height={28} />
            ) : statistics ? (
              <>
                <StatChip icon={<ApiOutlined />} label="APIs" count={statistics.total_apis ?? 0} />
                <StatChip icon={<StorageOutlined />} label="Endpoints" count={statistics.total_endpoints ?? 0} />
                <StatChip icon={<DnsOutlined />} label="Schemas" count={statistics.total_schemas ?? 0} />
                <StatChip icon={<SecurityOutlined />} label="Security" count={statistics.total_security_schemes ?? 0} />
              </>
            ) : null}
          </Stack>

          {/* Refresh */}
          <Tooltip title="Refresh data">
            <IconButton size="small" onClick={handleRefresh} sx={{ ml: 0.5 }}>
              <RefreshOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* ═══ Main Content: Navigator + Detail ═══ */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Loading overlay for API details */}
        {detailsLoading && (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <CircularProgress size={32} />
            <Typography color="text.secondary">Loading API structure...</Typography>
          </Box>
        )}

        {/* Error for details */}
        {detailsError && !detailsLoading && (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
            <Alert severity="warning" sx={{ maxWidth: 500 }}>
              Failed to load API details. The API may not have been fully indexed yet.
            </Alert>
          </Box>
        )}

        {/* Main explorer layout */}
        {!detailsLoading && !detailsError && (
          <>
            {/* Left: Navigator */}
            <Paper
              elevation={0}
              sx={{
                width: 280,
                flexShrink: 0,
                borderRight: 1,
                borderColor: 'divider',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {details ? (
                <EntityNavigator
                  endpoints={details.endpoints ?? []}
                  schemas={details.schemas ?? []}
                  securitySchemes={details.security_schemes ?? []}
                  servers={details.servers ?? []}
                  selected={selectedEntity}
                  onSelect={handleEntitySelect}
                />
              ) : (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.disabled">
                    Select an API to view its structure
                  </Typography>
                </Box>
              )}
            </Paper>

            {/* Right: Detail Panel */}
            <Paper
              elevation={0}
              sx={{
                flex: 1,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <EntityDetailPanel
                selected={selectedEntity}
                apiDetails={details}
                onNavigateToSchema={(schemaId) => handleEntitySelect({ type: 'schema', id: schemaId })}
              />
            </Paper>
          </>
        )}
      </Box>
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// Stat Chip
// ════════════════════════════════════════════════════════════════

const StatChip: React.FC<{
  icon: React.ReactElement;
  label: string;
  count?: number;
}> = ({ icon, label, count }) => (
  <Chip
    icon={React.cloneElement(icon, { sx: { fontSize: 14 } })}
    label={`${count ?? 0} ${label}`}
    size="small"
    variant="outlined"
    sx={{
      fontSize: '0.7rem',
      fontWeight: 600,
      height: 26,
      '& .MuiChip-icon': { ml: 0.5 },
    }}
  />
);

export default GovernanceExplorer;
