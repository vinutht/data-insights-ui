// Core insight tuple types based on the Python backend structure
export interface InsightTuple {
  id: number;
  question: string;
  sql_query: string;
  summary_template: string;
  summary_sql: string;
  recommendation_template?: string;
  recommendation_sql?: string;
  visualization: VisualizationConfig;
}

// Export API Catalog types
export * from './apiCatalog';

// Export Custom Dashboard types
export * from './customDashboard';

export interface VisualizationConfig {
  chart_type: ChartType;
  x_axis_column: string;
  y_axis_column: string | null;
  x_axis_title?: string | null;
  y_axis_title?: string | null;
  chart_title: string;
  color_column?: string | null;
  size_column?: string | null;
}

export type ChartType = 
  | 'bar' 
  | 'horizontal_bar'
  | 'line' 
  | 'pie' 
  | 'scatter' 
  | 'histogram' 
  | 'box' 
  | 'heatmap'
  | 'area'
  | 'donut';

export interface InsightTupleCollection {
  metadata: {
    source_file: string;
    generated_tuples: number;
    generation_timestamp: string;
  };
  insight_tuples: InsightTuple[];
}

// Dashboard grid layout types
export interface GridLayout {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
}

export interface DashboardLayout {
  id: string;
  name: string;
  description?: string;
  layouts: Record<string, GridLayout[]>; // breakpoint -> layout mapping
  created_at: string;
  updated_at: string;
}

// Portlet types
export interface PortletProps {
  insight: InsightTuple;
  uploadId: string; // Required for execute tuple API
  onRemove?: () => void;
  onRefresh?: () => void;
  onConfigure?: () => void;
}

export interface PortletState {
  isLoading: boolean;
  isError: boolean;
  error?: Error;
  data?: any[];
  lastRefreshed?: string;
}

// Execute Tuple API types
export interface ExecuteTupleResponse {
  success: boolean;
  message: string;
  timestamp: string;
  execution_id: string;
  main_query_result: {
    columns: string[];
    data: Record<string, any>[];
    row_count: number;
    execution_time_ms: number;
  };
  summary_query_result?: {
    columns: string[];
    data: Record<string, any>[];
    row_count: number;
    execution_time_ms: number;
  };
  processed_summary: string;
  visualization_data: {
    chart_type: ChartType;
    chart_config: {
      x_axis: string;
      y_axis: string;
      title: string;
      x_title?: string | null;
      y_title?: string | null;
    };
    chart_data: Record<string, any>[];
  };
  execution_timestamp: string;
}

// API response types
export interface QueryExecutionResponse {
  success: boolean;
  data?: any[];
  error?: string;
  execution_time?: number;
  row_count?: number;
}

export interface DatasetInfo {
  id: string;
  name: string;
  file_path: string;
  upload_date: string;
  row_count: number;
  column_count: number;
  file_size: number;
  insights_available: boolean;
}

// Theme types
export interface ThemeConfig {
  mode: 'light' | 'dark';
  primaryColor: string;
  secondaryColor: string;
  borderRadius: number;
  spacing: number;
}

// Dashboard state types
export interface DashboardState {
  selectedDataset: string | null;
  currentLayout: string | null;
  insightTuples: InsightTuple[];
  layouts: DashboardLayout[];
  isLoading: boolean;
  error: string | null;
  uploadedDatasets: UploadResponse[];
  currentUpload: UploadResponse | null;
  isUploading: boolean;
}

// Upload response types
export interface UploadResponse {
  success: boolean;
  message: string;
  timestamp: string;
  upload_id: string;
  table_name: string;
  insights: InsightTuple[];
  metadata: UploadMetadata;
}

export interface UploadMetadata {
  row_count: number;
  upload_timestamp: string;
  file_size_bytes: number;
  processing_time_seconds: number;
}

export interface UploadProgress {
  phase: 'uploading' | 'processing';
  percentage: number;
  message: string;
}

export interface UploadState {
  phase: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  progress: number;
  message: string;
  uploadId?: string;
  insights?: InsightTuple[];
  error?: string;
}

// User preferences
export interface UserPreferences {
  theme: ThemeConfig;
  defaultChartTypes: Record<string, ChartType>;
  gridSettings: {
    compactType: 'vertical' | 'horizontal' | null;
    margin: [number, number];
    rowHeight: number;
  };
  autoRefreshInterval: number; // in seconds
  enableAnimations: boolean;
}
