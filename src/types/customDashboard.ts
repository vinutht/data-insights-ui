// Custom Dashboard types – mirrors the backend Pydantic models
// in src/csv_insights/services/offline/custom_dashboard_models.py

// ---------------------------------------------------------------------------
// Enums / Union Types
// ---------------------------------------------------------------------------

export type PackStatus = 'active' | 'archived';

export type TupleStatus = 'active' | 'archived';

export type GenerationStatus = 'pending' | 'generating' | 'completed' | 'failed';

export type CustomChartType =
  | 'bar'
  | 'horizontal_bar'
  | 'horizontal_stacked_bar'
  | 'line'
  | 'scatter'
  | 'pie'
  | 'histogram'
  | 'box'
  | 'heatmap'
  | 'kpi_card'
  | 'markdown_card';

// Tuple type discriminator (SQL = default, DECLARATIVE = dataset-backed)
export type TupleType = 'SQL' | 'DECLARATIVE';

// Dataset lifecycle
export type DatasetStatus = 'active' | 'archived';

// Step types (v1: rowset only)
export type StepType = 'rowset';

// Schema column data types for dataset specifications
export type SchemaColumnType = 'string' | 'number' | 'boolean' | 'date' | 'datetime';

// ---------------------------------------------------------------------------
// Embedded / Nested Interfaces
// ---------------------------------------------------------------------------

export interface PackColumnDefinition {
  name: string;
  original_name: string;
  sanitized_name: string;
  dtype: string;
  description?: string | null;
  sample_values: any[];
  null_count: number;
  unique_count: number;
  is_nullable: boolean;
  is_primary_key: boolean;
}

export interface PackDataProfile {
  source_description?: string | null;
  row_count: number;
  column_count: number;
  columns: PackColumnDefinition[];
}

export interface TupleVisualizationConfig {
  chart_type: CustomChartType;
  x_axis_column?: string | null;
  y_axis_column?: string | null;
  chart_title: string;
  x_axis_title?: string | null;
  y_axis_title?: string | null;
  color_column?: string | null;
  size_column?: string | null;
  /** Jinja2 / markdown template string used by kpi_card and markdown_card renderers. */
  template?: string | null;
}

// ---------------------------------------------------------------------------
// Dataset Specification Models (Declarative Tuples)
// ---------------------------------------------------------------------------

export interface SchemaColumn {
  name: string;
  type: SchemaColumnType;
}

export interface SourceSpec {
  literal?: any | null;
  column?: string | null;
}

export interface RowDef {
  id: string;
  sql: string;
  map: Record<string, SourceSpec>;
}

export interface RowsetStep {
  id: string;
  type: StepType;
  schema: SchemaColumn[];
  rows: RowDef[];
}

export interface DatasetSpec {
  dataset_id: string;
  pack_id: string;
  name: string;
  description?: string | null;
  steps: RowsetStep[];
  output: string;
  status: DatasetStatus;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Core Domain Interfaces
// ---------------------------------------------------------------------------

export interface TuplePack {
  pack_id: string;
  name: string;
  description?: string | null;
  data_profile: PackDataProfile;
  status: PackStatus;
  tags: string[];
  tuple_count: number;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomTuple {
  tuple_id: string;
  pack_id: string;
  name?: string | null;
  description: string;
  question?: string | null;
  sql_query?: string | null;
  summary_sql?: string | null;
  summary_template?: string | null;
  // ── Declarative tuple support ──
  tuple_type?: TupleType;          // defaults to 'SQL' if absent
  dataset_ref?: string | null;     // dataset_id for DECLARATIVE tuples
  // ───────────────────────────────
  visualization?: TupleVisualizationConfig | null;
  status: TupleStatus;
  generation_status: GenerationStatus;
  generation_error?: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// API Request Types
// ---------------------------------------------------------------------------

export interface CreateTuplePackRequest {
  name: string;
  description?: string | null | undefined;
  data_profile?: PackDataProfile | null | undefined;
  tags?: string[];
  created_by?: string | null | undefined;
}

export interface UpdateTuplePackRequest {
  name?: string;
  description?: string | null;
  data_profile?: PackDataProfile | null;
  tags?: string[];
  status?: PackStatus;
}

export interface CreateTupleRequest {
  pack_id: string;
  name?: string | null | undefined;
  description: string;
  order_index?: number;
}

export interface UpdateTupleRequest {
  name?: string | null;
  description?: string | null;
  question?: string | null;
  sql_query?: string | null;
  summary_sql?: string | null;
  summary_template?: string | null;
  visualization?: TupleVisualizationConfig | null;
  status?: TupleStatus;
  order_index?: number;
}

// ---------------------------------------------------------------------------
// Advanced Tuple Creation Request Types (manual / hand-coded flow)
// ---------------------------------------------------------------------------

export interface CreateAdvancedTupleRequest {
  pack_id: string;
  tuple_type: TupleType;
  name?: string | null;
  description: string;
  question: string;
  order_index?: number;
  // SQL tuple fields (required when tuple_type == 'SQL')
  sql_query?: string | null;
  summary_sql?: string | null;
  summary_template?: string | null;
  // Declarative tuple fields (required when tuple_type == 'DECLARATIVE')
  dataset_ref?: string | null;
  // Always required — user specifies full chart config
  visualization: TupleVisualizationConfig;
}

export interface UpdateAdvancedTupleRequest {
  name?: string | null;
  description?: string | null;
  question?: string | null;
  sql_query?: string | null;
  summary_sql?: string | null;
  summary_template?: string | null;
  dataset_ref?: string | null;
  visualization?: TupleVisualizationConfig | null;
  status?: TupleStatus;
  order_index?: number;
}

// ---------------------------------------------------------------------------
// Dataset CRUD Request / Response Types
// ---------------------------------------------------------------------------

export interface CreateDatasetRequest {
  pack_id: string;
  name: string;
  description?: string | null;
  steps: RowsetStep[];
  output: string;
}

export interface UpdateDatasetRequest {
  name?: string | null;
  description?: string | null;
  steps?: RowsetStep[] | null;
  output?: string | null;
  status?: DatasetStatus | null;
}

export interface DatasetSpecResponse {
  success: boolean;
  message?: string | null;
  data: DatasetSpec;
}

export interface DatasetSpecListResponse {
  success: boolean;
  message?: string | null;
  data: DatasetSpec[];
  total_count: number;
}

// ---------------------------------------------------------------------------
// API Response Types
// ---------------------------------------------------------------------------

export interface TuplePackResponse {
  success: boolean;
  message?: string | null;
  data: TuplePack;
}

export interface TuplePackListResponse {
  success: boolean;
  message?: string | null;
  data: TuplePack[];
  total_count: number;
}

export interface CustomTupleResponse {
  success: boolean;
  message?: string | null;
  data: CustomTuple;
}

export interface CustomTupleListResponse {
  success: boolean;
  message?: string | null;
  data: CustomTuple[];
  total_count: number;
}

export interface TupleExecutionResult {
  tuple_id: string;
  question?: string | null;
  sql_query?: string | null;
  summary?: string | null;
  visualization?: TupleVisualizationConfig | null;
  query_result?: {
    columns: string[];
    data: Record<string, any>[];
    row_count: number;
    execution_time_ms: number;
  } | null;
  execution_time_ms?: number | null;
  success: boolean;
  error?: string | null;
}

export interface DashboardExecutionResponse {
  success: boolean;
  message?: string | null;
  pack_id: string;
  pack_name?: string | null;
  table_name?: string | null;
  results: TupleExecutionResult[];
  total_tuples: number;
  successful_tuples: number;
  failed_tuples: number;
  total_execution_time_ms?: number | null;
}

// ---------------------------------------------------------------------------
// Chart Rendering Types (server-side HD image generation)
// ---------------------------------------------------------------------------

export interface ChartRenderRequest {
  chart_type: string;
  query_result: {
    columns: string[];
    data: Record<string, any>[];
    row_count?: number;
  };
  x_axis_column?: string | null;
  y_axis_column?: string | null;
  z_axis_column?: string | null;
  title?: string | null;
  x_axis_title?: string | null;
  y_axis_title?: string | null;
  color_column?: string | null;
  size_column?: string | null;
  /**
   * Additional encoding channel mappings for specialised chart types.
   * Keys are channel names (e.g. 'source', 'target', 'value', 'theta',
   * 'id', 'parent', 'dimensions', 'location', 'latitude', 'longitude'),
   * values are column names.  For 'dimensions' / 'variables' pass a
   * comma-separated list of column names.
   */
  extra_encodings?: Record<string, string> | null;
  /**
   * Summary text for the query result.  When chart_type is 'data_table',
   * the backend renders a styled text-based summary card instead of a
   * table image.  Pass the processed summary from the execution result.
   */
  summary_text?: string | null;
  /** Jinja2 / markdown template forwarded from visualization.template. */
  template?: string | null;
  theme?: string;
  export_format?: string;
  width?: number | null;
  height?: number | null;
  dpi?: number;
}

export interface ChartRenderResponse {
  success: boolean;
  image_base64?: string | null;
  format: string;
  chart_type: string;
  engine_chart_type: string;
  width?: number | null;
  height?: number | null;
  render_time_ms: number;
  warnings: string[];
  error?: string | null;
}

// ---------------------------------------------------------------------------
// UI / Store Types
// ---------------------------------------------------------------------------

export interface CustomDashboardFilters {
  status?: PackStatus;
  tags?: string[];
  searchQuery?: string;
}

export interface CustomDashboardState {
  // Data
  packs: TuplePack[];
  selectedPack: TuplePack | null;
  tuples: CustomTuple[];
  datasets: DatasetSpec[];
  executionResults: TupleExecutionResult[];

  // UI state
  isLoading: boolean;
  error: string | null;
  activeTab: 'packs' | 'tuples' | 'execute';
  filters: CustomDashboardFilters;

  // View preferences
  viewMode: 'grid' | 'list';
  sortBy: 'name' | 'created_at' | 'updated_at' | 'tuple_count';
  sortOrder: 'asc' | 'desc';
}

export interface CustomDashboardActions {
  // Pack actions
  setPacks: (packs: TuplePack[]) => void;
  setSelectedPack: (pack: TuplePack | null) => void;
  addPack: (pack: TuplePack) => void;
  updatePack: (packId: string, updates: Partial<TuplePack>) => void;
  removePack: (packId: string) => void;

  // Tuple actions
  setTuples: (tuples: CustomTuple[]) => void;
  addTuple: (tuple: CustomTuple) => void;
  updateTuple: (tupleId: string, updates: Partial<CustomTuple>) => void;
  removeTuple: (tupleId: string) => void;

  // Dataset actions
  setDatasets: (datasets: DatasetSpec[]) => void;
  addDataset: (dataset: DatasetSpec) => void;
  updateDatasetInStore: (datasetId: string, updates: Partial<DatasetSpec>) => void;
  removeDataset: (datasetId: string) => void;

  // Execution actions
  setExecutionResults: (results: TupleExecutionResult[]) => void;
  clearExecutionResults: () => void;

  // UI actions
  setActiveTab: (tab: 'packs' | 'tuples' | 'execute') => void;
  setFilters: (filters: Partial<CustomDashboardFilters>) => void;
  clearFilters: () => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  setSortBy: (sortBy: string, sortOrder: 'asc' | 'desc') => void;

  // State management
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export interface CustomDashboardStore
  extends CustomDashboardState,
    CustomDashboardActions {}
