/**
 * Shared utilities for the custom-dashboard advanced-tuple feature.
 *
 * Centralises SQL-safety validation and the editor-state → API-request
 * transformation so that AdvancedTupleModal, DatasetSpecEditor, and
 * DatasetSpecList all use the same logic.
 */

import type {
  CreateDatasetRequest,
  SchemaColumnType,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const DANGEROUS_SQL_KEYWORDS = [
  'DROP', 'DELETE', 'UPDATE', 'INSERT', 'CREATE',
  'ALTER', 'TRUNCATE', 'EXEC', 'EXECUTE',
] as const;

export const SCHEMA_COLUMN_TYPES: SchemaColumnType[] = [
  'string',
  'number',
  'boolean',
  'date',
  'datetime',
];

// ---------------------------------------------------------------------------
// SQL safety validation
// ---------------------------------------------------------------------------

/**
 * Returns a human-readable error string if the SQL contains a dangerous
 * keyword (DDL / DML).  Returns `null` when safe.
 */
export function validateSqlSafety(sql: string): string | null {
  const upper = sql.toUpperCase();
  for (const kw of DANGEROUS_SQL_KEYWORDS) {
    if (upper.includes(kw)) {
      return `SQL contains forbidden keyword: ${kw}`;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Editor state → API request conversion
// ---------------------------------------------------------------------------

/**
 * Local editor row state used by DatasetSpecEditor.
 * Re-exported here so callers that only need the converter don't have to
 * depend on the component file.
 */
export interface EditorRowState {
  id: string;
  sql: string;
  map: Record<string, { sourceType: 'literal' | 'column'; value: string }>;
}

export interface EditorSchemaColumn {
  name: string;
  type: SchemaColumnType;
}

export interface DatasetEditorSnapshot {
  name: string;
  description: string;
  stepId: string;
  schema: EditorSchemaColumn[];
  rows: EditorRowState[];
  output: string;
}

/**
 * Convert the editor's local state into the API `CreateDatasetRequest`.
 *
 * This is the single source of truth for the `{ sourceType, value }` →
 * `{ literal } | { column }` transformation.
 */
export function buildCreateDatasetRequest(
  packId: string,
  editor: DatasetEditorSnapshot,
): CreateDatasetRequest {
  return {
    pack_id: packId,
    name: editor.name,
    description: editor.description || null,
    steps: [
      {
        id: editor.stepId,
        type: 'rowset',
        schema: editor.schema.map((c) => ({ name: c.name, type: c.type })),
        rows: editor.rows.map((r) => ({
          id: r.id,
          sql: r.sql,
          map: Object.fromEntries(
            Object.entries(r.map).map(([col, spec]) => [
              col,
              spec.sourceType === 'literal'
                ? { literal: spec.value }
                : { column: spec.value },
            ]),
          ),
        })),
      },
    ],
    output: editor.output,
  };
}
