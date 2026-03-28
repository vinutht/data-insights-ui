import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Stack,
  Paper,
  Divider,
  Alert,
  Tooltip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Radio,
  RadioGroup,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import type { SchemaColumnType } from '@/types/customDashboard';
import { SCHEMA_COLUMN_TYPES, validateSqlSafety } from './shared';

// ---------------------------------------------------------------------------
// Editor State Types
// ---------------------------------------------------------------------------

export interface RowEditorState {
  id: string;
  sql: string;
  map: Record<string, { sourceType: 'literal' | 'column'; value: string }>;
}

export interface SchemaColumnState {
  name: string;
  type: SchemaColumnType;
}

export interface DatasetEditorState {
  name: string;
  description: string;
  stepId: string;
  schema: SchemaColumnState[];
  rows: RowEditorState[];
  output: string;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateDatasetEditor(state: DatasetEditorState): string[] {
  const errors: string[] = [];

  if (!state.name.trim()) errors.push('Dataset name is required');

  // Schema validation
  if (state.schema.length === 0) {
    errors.push('At least one schema column is required');
  }
  const colNames = state.schema.map((c) => c.name);
  const dupeCols = colNames.filter((n, i) => n.trim() && colNames.indexOf(n) !== i);
  if (dupeCols.length) errors.push(`Duplicate schema column: ${dupeCols[0]}`);
  if (state.schema.some((c) => !c.name.trim()))
    errors.push('All column names are required');

  // Row validation
  if (state.rows.length === 0) {
    errors.push('At least one row is required');
  }
  const rowIds = state.rows.map((r) => r.id);
  const dupeRows = rowIds.filter((id, i) => id.trim() && rowIds.indexOf(id) !== i);
  if (dupeRows.length) errors.push(`Duplicate row ID: ${dupeRows[0]}`);

  for (const row of state.rows) {
    if (!row.id.trim()) errors.push('All row IDs are required');
    if (!row.sql.trim()) errors.push(`Row "${row.id || '?'}": SQL is required`);

    const sqlErr = validateSqlSafety(row.sql);
    if (sqlErr) errors.push(`Row "${row.id || '?'}": ${sqlErr}`);

    // Map coverage
    const mappedCols = Array.from(new Set(Object.keys(row.map)));
    const schemaColArr = Array.from(new Set(colNames.filter((n) => n.trim())));
    for (const col of schemaColArr) {
      if (!mappedCols.includes(col))
        errors.push(`Row "${row.id || '?'}": missing mapping for "${col}"`);
    }
    for (const col of mappedCols) {
      if (!schemaColArr.includes(col))
        errors.push(`Row "${row.id || '?'}": unknown column "${col}"`);
    }

    // SourceSpec validation
    for (const [col, spec] of Object.entries(row.map)) {
      if (spec.sourceType === 'column' && !spec.value.trim()) {
        errors.push(
          `Row "${row.id || '?'}", column "${col}": column name is required`,
        );
      }
    }
  }

  // Output validation
  if (state.output !== state.stepId) {
    errors.push(`Output references unknown step: "${state.output}"`);
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Helper: create empty map matching current schema
// ---------------------------------------------------------------------------

function createEmptyMap(
  schema: SchemaColumnState[],
): Record<string, { sourceType: 'literal' | 'column'; value: string }> {
  const map: Record<string, { sourceType: 'literal' | 'column'; value: string }> = {};
  for (const col of schema) {
    if (col.name.trim()) {
      map[col.name] = { sourceType: 'literal', value: '' };
    }
  }
  return map;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface DatasetSpecEditorProps {
  /** Initial state (for editing an existing dataset). */
  initialState?: Partial<DatasetEditorState>;
  /** Called when the user clicks Save / submit. */
  onSave: (state: DatasetEditorState) => void;
  /** Called when the user cancels. */
  onCancel: () => void;
  /** Whether a save/create operation is in flight. */
  saving?: boolean;
  /** Label for the save button. */
  saveLabel?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const DatasetSpecEditor: React.FC<DatasetSpecEditorProps> = ({
  initialState,
  onSave,
  onCancel,
  saving = false,
  saveLabel = 'Save Dataset',
}) => {
  const [state, setState] = useState<DatasetEditorState>(() => ({
    name: initialState?.name ?? '',
    description: initialState?.description ?? '',
    stepId: initialState?.stepId ?? 'main',
    schema: initialState?.schema ?? [{ name: '', type: 'string' }],
    rows: initialState?.rows ?? [
      { id: '', sql: '', map: createEmptyMap(initialState?.schema ?? []) },
    ],
    output: initialState?.output ?? 'main',
  }));

  const errors = validateDatasetEditor(state);

  // ---- Sync row maps when schema changes ----
  const syncMaps = useCallback(
    (schema: SchemaColumnState[], rows: RowEditorState[]): RowEditorState[] => {
      const validNames = Array.from(new Set(schema.map((c) => c.name).filter((n) => n.trim())));
      return rows.map((row) => {
        const newMap: typeof row.map = {};
        for (const colName of validNames) {
          newMap[colName] = row.map[colName] ?? { sourceType: 'literal' as const, value: '' };
        }
        return { ...row, map: newMap };
      });
    },
    [],
  );

  // ---- Schema actions ----
  const addSchemaColumn = () => {
    const newSchema = [...state.schema, { name: '', type: 'string' as SchemaColumnType }];
    const newRows = syncMaps(newSchema, state.rows);
    setState((s) => ({ ...s, schema: newSchema, rows: newRows }));
  };

  const removeSchemaColumn = (index: number) => {
    const newSchema = state.schema.filter((_, i) => i !== index);
    const newRows = syncMaps(newSchema, state.rows);
    setState((s) => ({ ...s, schema: newSchema, rows: newRows }));
  };

  const updateSchemaColumn = (
    index: number,
    field: 'name' | 'type',
    value: string,
  ) => {
    const oldName = state.schema[index]?.name;
    const newSchema = state.schema.map((col, i) =>
      i === index ? { ...col, [field]: value } : col,
    );
    // If the name changed, remap in all rows
    let newRows = state.rows;
    if (field === 'name' && oldName !== value) {
      newRows = state.rows.map((row) => {
        const newMap: typeof row.map = {};
        for (const [k, v] of Object.entries(row.map)) {
          if (k === oldName) {
            if (value.trim()) newMap[value] = v;
          } else {
            newMap[k] = v;
          }
        }
        // Add entry for new name if it doesn't already exist
        if (value.trim() && !(value in newMap)) {
          newMap[value] = { sourceType: 'literal', value: '' };
        }
        return { ...row, map: newMap };
      });
    }
    setState((s) => ({ ...s, schema: newSchema, rows: newRows }));
  };

  // ---- Row actions ----
  const addRow = () => {
    const newRow: RowEditorState = {
      id: '',
      sql: '',
      map: createEmptyMap(state.schema),
    };
    setState((s) => ({ ...s, rows: [...s.rows, newRow] }));
  };

  const removeRow = (index: number) => {
    setState((s) => ({
      ...s,
      rows: s.rows.filter((_, i) => i !== index),
    }));
  };

  const updateRow = (index: number, field: 'id' | 'sql', value: string) => {
    setState((s) => ({
      ...s,
      rows: s.rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)),
    }));
  };

  const updateRowMap = (
    rowIndex: number,
    colName: string,
    field: 'sourceType' | 'value',
    value: string,
  ) => {
    setState((s) => ({
      ...s,
      rows: s.rows.map((r, i) => {
        if (i !== rowIndex) return r;
        const existing = r.map[colName] ?? { sourceType: 'literal' as const, value: '' };
        return {
          ...r,
          map: {
            ...r.map,
            [colName]: {
              sourceType: (field === 'sourceType' ? value : existing.sourceType) as 'literal' | 'column',
              value: field === 'value' ? value : existing.value,
            },
          },
        };
      }),
    }));
  };

  // ---- Submit ----
  const handleSave = () => {
    if (errors.length === 0) {
      onSave(state);
    }
  };

  // ---- Render ----
  return (
    <Box>
      {/* Header fields */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <TextField
          label="Dataset Name"
          value={state.name}
          onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
          fullWidth
          required
          size="small"
          placeholder="e.g. Health Summary"
        />
        <TextField
          label="Description (optional)"
          value={state.description}
          onChange={(e) =>
            setState((s) => ({ ...s, description: e.target.value }))
          }
          fullWidth
          size="small"
          multiline
          rows={2}
          placeholder="e.g. KPI metrics for device health dashboard"
        />
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {/* ── Schema Section ── */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Schema — Output Columns
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        Define the columns that each row will produce. Every row must provide a
        value for each column.
      </Typography>

      {state.schema.map((col, idx) => (
        <Stack
          key={idx}
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <TextField
            label="Column Name"
            value={col.name}
            onChange={(e) => updateSchemaColumn(idx, 'name', e.target.value)}
            size="small"
            sx={{ flex: 2 }}
            placeholder="e.g. metric"
          />
          <FormControl size="small" sx={{ flex: 1, minWidth: 120 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={col.type}
              label="Type"
              onChange={(e) =>
                updateSchemaColumn(idx, 'type', e.target.value)
              }
            >
              {SCHEMA_COLUMN_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Tooltip title="Remove column">
            <IconButton
              size="small"
              color="error"
              onClick={() => removeSchemaColumn(idx)}
              disabled={state.schema.length <= 1}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ))}

      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addSchemaColumn}
        sx={{ mb: 3 }}
      >
        Add Column
      </Button>

      <Divider sx={{ mb: 2 }} />

      {/* ── Rows Section ── */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Rows — Each Row = One SQL + Mapping
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        Each row executes its own SQL (must return exactly 1 row) and maps
        the result into the schema columns via literal values or column
        references. Type everything by hand.
      </Typography>

      {state.rows.map((row, rowIdx) => (
        <Accordion key={rowIdx} defaultExpanded sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%' }}>
              <Chip
                label={row.id || `Row #${rowIdx + 1}`}
                size="small"
                variant="outlined"
              />
              <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
                {row.sql ? row.sql.slice(0, 60) + (row.sql.length > 60 ? '…' : '') : 'No SQL'}
              </Typography>
              <Tooltip title="Remove row">
                <IconButton
                  size="small"
                  color="error"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRow(rowIdx);
                  }}
                  disabled={state.rows.length <= 1}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              <TextField
                label="Row ID"
                value={row.id}
                onChange={(e) => updateRow(rowIdx, 'id', e.target.value)}
                size="small"
                fullWidth
                required
                placeholder="e.g. total_devices"
                helperText="Unique identifier for this row (used in error messages)"
              />
              <TextField
                label="SQL Query"
                value={row.sql}
                onChange={(e) => updateRow(rowIdx, 'sql', e.target.value)}
                size="small"
                fullWidth
                required
                multiline
                rows={3}
                placeholder={'SELECT COUNT(*) AS v FROM data_table'}
                helperText={
                  'DuckDB SQL using "data_table" as the table name. Must return exactly 1 row.'
                }
                error={!!row.sql && !!validateSqlSafety(row.sql)}
              />
              {row.sql && validateSqlSafety(row.sql) && (
                <Alert severity="error" sx={{ py: 0 }}>
                  {validateSqlSafety(row.sql)}
                </Alert>
              )}

              {/* Column Mapping */}
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                Column Mapping
              </Typography>
              {Object.entries(row.map).map(([colName, spec]) => (
                <Paper
                  key={colName}
                  variant="outlined"
                  sx={{ px: 2, py: 1.5 }}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    alignItems={{ sm: 'center' }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{ minWidth: 100 }}
                    >
                      {colName}
                    </Typography>
                    <RadioGroup
                      row
                      value={spec.sourceType}
                      onChange={(e) =>
                        updateRowMap(
                          rowIdx,
                          colName,
                          'sourceType',
                          e.target.value,
                        )
                      }
                    >
                      <FormControlLabel
                        value="literal"
                        control={<Radio size="small" />}
                        label="Literal"
                      />
                      <FormControlLabel
                        value="column"
                        control={<Radio size="small" />}
                        label="Column"
                      />
                    </RadioGroup>
                    <TextField
                      size="small"
                      value={spec.value}
                      onChange={(e) =>
                        updateRowMap(rowIdx, colName, 'value', e.target.value)
                      }
                      placeholder={
                        spec.sourceType === 'literal'
                          ? 'Type a fixed value'
                          : 'SQL result column name'
                      }
                      label={
                        spec.sourceType === 'literal'
                          ? 'Literal Value'
                          : 'Column Name'
                      }
                      sx={{ flex: 1 }}
                    />
                  </Stack>
                </Paper>
              ))}

              {Object.keys(row.map).length === 0 && (
                <Alert severity="info" sx={{ py: 0 }}>
                  Add schema columns above to see mapping fields here.
                </Alert>
              )}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}

      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addRow}
        sx={{ mb: 3 }}
      >
        Add Row
      </Button>

      <Divider sx={{ mb: 2 }} />

      {/* ── Output ── */}
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Output Step
      </Typography>
      <TextField
        label="Step ID"
        value={state.output}
        onChange={(e) => setState((s) => ({ ...s, output: e.target.value }))}
        size="small"
        helperText={`References the step whose result is the final table. Must match step ID "${state.stepId}".`}
        sx={{ mb: 3 }}
      />

      {/* Errors summary */}
      {errors.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
            {errors.length} validation issue{errors.length > 1 ? 's' : ''}:
          </Typography>
          {errors.slice(0, 5).map((err, i) => (
            <Typography key={i} variant="caption" display="block">
              • {err}
            </Typography>
          ))}
          {errors.length > 5 && (
            <Typography variant="caption" color="text.secondary">
              …and {errors.length - 5} more
            </Typography>
          )}
        </Alert>
      )}

      {/* Actions */}
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={errors.length > 0 || saving}
        >
          {saving ? 'Saving…' : saveLabel}
        </Button>
      </Stack>
    </Box>
  );
};

export default DatasetSpecEditor;
