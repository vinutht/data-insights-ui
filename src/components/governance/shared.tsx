/**
 * Shared governance UI widgets.
 *
 * - MethodBadge          — Color-coded HTTP method label
 * - SensitivityChip      — Sensitivity level chip
 * - InlineEditField      — Click-to-edit text field
 * - StatusChip           — Lifecycle status chip
 * - EntityTypeIcon       — Icon per entity type
 * - SectionHeader        — Collapsible section header for navigator
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Box, Typography, Chip, TextField, IconButton, Tooltip,
  alpha, InputAdornment,
} from '@mui/material';
import {
  Edit as EditIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Api as ApiIcon,
  Dns as ServerIcon,
  Code as EndpointIcon,
  TuneOutlined as ParamIcon,
  DataObject as SchemaIcon,
  ViewColumn as PropertyIcon,
  HttpOutlined as ResponseIcon,
  Lock as SecurityIcon,
  ExpandMore,
  ChevronRight,
  DataObject,
} from '@mui/icons-material';

// ════════════════════════════════════════════════════════════════
// MethodBadge
// ════════════════════════════════════════════════════════════════

const METHOD_COLORS: Record<string, string> = {
  GET: '#16a34a',     // green
  POST: '#2563eb',    // blue
  PUT: '#d97706',     // amber
  PATCH: '#7c3aed',   // purple
  DELETE: '#dc2626',  // red
  HEAD: '#6b7280',    // gray
  OPTIONS: '#6b7280', // gray
};

interface MethodBadgeProps {
  method: string;
  size?: 'small' | 'medium';
}

export const MethodBadge: React.FC<MethodBadgeProps> = ({ method, size = 'small' }) => {
  const m = method.toUpperCase();
  const bg = METHOD_COLORS[m] ?? '#6b7280';
  const isSmall = size === 'small';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: isSmall ? 0.8 : 1.2,
        py: isSmall ? 0.15 : 0.3,
        borderRadius: '4px',
        backgroundColor: bg,
        color: '#fff',
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontSize: isSmall ? '0.65rem' : '0.75rem',
        fontWeight: 700,
        letterSpacing: '0.02em',
        lineHeight: 1.4,
        minWidth: isSmall ? 42 : 56,
        textAlign: 'center',
        flexShrink: 0,
      }}
    >
      {m}
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// SensitivityChip
// ════════════════════════════════════════════════════════════════

interface SensitivityChipProps {
  sensitivity?: string;
  size?: 'small' | 'medium';
}

export const SensitivityChip: React.FC<SensitivityChipProps> = ({ sensitivity = 'standard', size = 'small' }) => {
  const s = sensitivity.toLowerCase();
  const color = s === 'pii' ? 'warning' : s === 'secret' || s === 'restricted' ? 'error' : s === 'confidential' ? 'info' : 'success';
  const needsIcon = s === 'pii' || s === 'secret' || s === 'restricted';

  return (
    <Chip
      label={sensitivity.toUpperCase()}
      size={size}
      color={color as any}
      {...(needsIcon ? { icon: <SecurityIcon sx={{ fontSize: 14 }} /> } : {})}
      sx={{ fontWeight: 600, minWidth: 75, fontSize: '0.7rem' }}
    />
  );
};

// ════════════════════════════════════════════════════════════════
// StatusChip
// ════════════════════════════════════════════════════════════════

interface StatusChipProps {
  status?: string;
  size?: 'small' | 'medium';
}

export const StatusChip: React.FC<StatusChipProps> = ({ status = 'active', size = 'small' }) => {
  const s = status.toLowerCase();
  const color = s === 'active' ? 'success' : s === 'deprecated' ? 'warning' : s === 'archived' ? 'default' : 'info';

  return (
    <Chip
      label={status}
      size={size}
      color={color as any}
      variant="outlined"
      sx={{ fontWeight: 500, textTransform: 'capitalize', fontSize: '0.75rem' }}
    />
  );
};

// ════════════════════════════════════════════════════════════════
// InlineEditField
// ════════════════════════════════════════════════════════════════

interface InlineEditFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onSave: (newValue: string) => void;
  multiline?: boolean;
  disabled?: boolean;
}

export const InlineEditField: React.FC<InlineEditFieldProps> = ({
  label, value, placeholder, onSave, multiline = false, disabled = false,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const handleSave = useCallback(() => {
    if (draft !== value) onSave(draft);
    setEditing(false);
  }, [draft, value, onSave]);

  const handleCancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) handleSave();
    if (e.key === 'Escape') handleCancel();
  }, [handleSave, handleCancel, multiline]);

  if (editing) {
    return (
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block', fontWeight: 600 }}>
          {label}
        </Typography>
        <TextField
          inputRef={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? ''}
          fullWidth
          size="small"
          multiline={multiline}
          {...(multiline ? { rows: 3 } : {})}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={handleSave} color="primary"><CheckIcon fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={handleCancel}><CloseIcon fontSize="small" /></IconButton>
                </InputAdornment>
              ),
            },
          }}
          sx={{ '& .MuiOutlinedInput-root': { backgroundColor: (t) => alpha(t.palette.primary.main, 0.04) } }}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        mb: 1.5,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        cursor: disabled ? 'default' : 'pointer',
        borderRadius: 1,
        px: 1,
        py: 0.5,
        transition: 'background 0.15s',
        '&:hover': disabled ? {} : { backgroundColor: (t) => alpha(t.palette.primary.main, 0.04) },
      }}
      onClick={disabled ? undefined : () => setEditing(true)}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: value ? 'text.primary' : 'text.disabled',
            fontStyle: value ? 'normal' : 'italic',
            wordBreak: 'break-word',
          }}
        >
          {value || placeholder || `Set ${label.toLowerCase()}...`}
        </Typography>
      </Box>
      {!disabled && (
        <Tooltip title={`Edit ${label}`}>
          <EditIcon sx={{ fontSize: 16, color: 'text.disabled', mt: 0.5, flexShrink: 0 }} />
        </Tooltip>
      )}
    </Box>
  );
};

// ════════════════════════════════════════════════════════════════
// EntityTypeIcon
// ════════════════════════════════════════════════════════════════

export type EntityType =
  | 'api' | 'server' | 'endpoint' | 'parameter'
  | 'schema' | 'property' | 'response' | 'security_scheme'
  | 'request_body' | 'header';

const ENTITY_ICONS: Record<EntityType, React.ElementType> = {
  api: ApiIcon,
  server: ServerIcon,
  endpoint: EndpointIcon,
  parameter: ParamIcon,
  schema: SchemaIcon,
  property: PropertyIcon,
  response: ResponseIcon,
  security_scheme: SecurityIcon,
  request_body: DataObject,
  header: PropertyIcon,
};

const ENTITY_LABELS: Record<EntityType, string> = {
  api: 'API',
  server: 'Server',
  endpoint: 'Endpoint',
  parameter: 'Parameter',
  schema: 'Schema',
  property: 'Property',
  response: 'Response',
  security_scheme: 'Security Scheme',
  request_body: 'Request Body',
  header: 'Response Header',
};

interface EntityTypeIconProps {
  type: EntityType;
  size?: number;
  color?: string;
}

export const EntityTypeIcon: React.FC<EntityTypeIconProps> = ({ type, size = 20, color }) => {
  const Icon = ENTITY_ICONS[type] ?? DataObject;
  return <Icon sx={{ fontSize: size, color: color ?? 'primary.main' }} />;
};

export const getEntityLabel = (type: EntityType): string => ENTITY_LABELS[type] ?? type;

// ════════════════════════════════════════════════════════════════
// SectionHeader — collapsible header used in the navigator
// ════════════════════════════════════════════════════════════════

interface SectionHeaderProps {
  label: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  icon?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ label, count, expanded, onToggle, icon }) => (
  <Box
    onClick={onToggle}
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 0.5,
      px: 1.5,
      py: 1,
      cursor: 'pointer',
      borderRadius: 1,
      userSelect: 'none',
      transition: 'background 0.15s',
      '&:hover': { backgroundColor: (t) => alpha(t.palette.action.hover, 0.6) },
    }}
  >
    {expanded ? <ExpandMore sx={{ fontSize: 18, color: 'text.secondary' }} /> : <ChevronRight sx={{ fontSize: 18, color: 'text.secondary' }} />}
    {icon}
    <Typography variant="subtitle2" sx={{ fontWeight: 700, flex: 1, letterSpacing: '0.03em', textTransform: 'uppercase', fontSize: '0.7rem' }}>
      {label}
    </Typography>
    <Chip label={count} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }} />
  </Box>
);

// ════════════════════════════════════════════════════════════════
// PathDisplay — Truncated API path with tooltip
// ════════════════════════════════════════════════════════════════

interface PathDisplayProps {
  path: string;
  maxLength?: number;
}

export const PathDisplay: React.FC<PathDisplayProps> = ({ path, maxLength = 30 }) => {
  const display = path.length > maxLength ? '...' + path.slice(-(maxLength - 3)) : path;
  const needsTooltip = path.length > maxLength;

  const content = (
    <Typography
      variant="body2"
      sx={{
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontSize: '0.78rem',
        lineHeight: 1.4,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
    >
      {display}
    </Typography>
  );

  return needsTooltip ? <Tooltip title={path} arrow>{content}</Tooltip> : content;
};
