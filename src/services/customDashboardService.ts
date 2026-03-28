import axios from 'axios';
import type {
  TuplePack,
  CustomTuple,
  TuplePackResponse,
  TuplePackListResponse,
  CustomTupleResponse,
  CustomTupleListResponse,
  DashboardExecutionResponse,
  CreateTuplePackRequest,
  UpdateTuplePackRequest,
  CreateTupleRequest,
  UpdateTupleRequest,
  ChartRenderRequest,
  ChartRenderResponse,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Base URL resolution
// ---------------------------------------------------------------------------

const getBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (apiUrl) {
    return apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  }
  return 'http://localhost:5000';
};

const BASE_URL = getBaseUrl();
const CUSTOM_DASHBOARD_BASE = `${BASE_URL}/api/v1/custom-dashboard`;

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const apiClient = axios.create({
  baseURL: CUSTOM_DASHBOARD_BASE,
  timeout: 120_000, // 2 min – execution can be slow
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
  (config) => {
    console.log(`[Custom Dashboard] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[Custom Dashboard] Request error:', error);
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(
      `[Custom Dashboard] Response ${response.status} from ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    console.error(
      '[Custom Dashboard] Response error:',
      error.response?.data || error.message,
    );
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Error class
// ---------------------------------------------------------------------------

export class CustomDashboardError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string,
    public details?: Record<string, any>,
  ) {
    super(message);
    this.name = 'CustomDashboardError';
  }

  static fromAxiosError(error: any): CustomDashboardError {
    if (error instanceof CustomDashboardError) return error;
    if (axios.isAxiosError(error)) {
      const data = error.response?.data;
      return new CustomDashboardError(
        data?.detail || data?.message || error.message || 'Unknown error',
        error.response?.status,
        data?.code,
        data,
      );
    }
    return new CustomDashboardError(
      error instanceof Error ? error.message : String(error),
    );
  }
}

// ---------------------------------------------------------------------------
// Service class – all static methods
// ---------------------------------------------------------------------------

export class CustomDashboardService {
  // -----------------------------------------------------------------------
  // Tuple Packs
  // -----------------------------------------------------------------------

  /**
   * Create a new tuple pack.
   */
  static async createPack(
    request: CreateTuplePackRequest,
  ): Promise<TuplePackResponse> {
    const response = await apiClient.post<TuplePackResponse>('/packs', request);
    return response.data;
  }

  /**
   * List all tuple packs (optional status filter).
   */
  static async listPacks(params: {
    status?: string | undefined;
    offset?: number;
    limit?: number;
  } = {}): Promise<TuplePackListResponse> {
    const qp = new URLSearchParams();
    if (params.status) qp.append('status', params.status);
    if (params.offset !== undefined) qp.append('offset', String(params.offset));
    if (params.limit !== undefined) qp.append('limit', String(params.limit));

    const url = `/packs${qp.toString() ? `?${qp.toString()}` : ''}`;
    const response = await apiClient.get<TuplePackListResponse>(url);
    return response.data;
  }

  /**
   * Get a single tuple pack by ID.
   */
  static async getPack(packId: string): Promise<TuplePackResponse> {
    const response = await apiClient.get<TuplePackResponse>(`/packs/${packId}`);
    return response.data;
  }

  /**
   * Update a tuple pack.
   */
  static async updatePack(
    packId: string,
    request: UpdateTuplePackRequest,
  ): Promise<TuplePackResponse> {
    const response = await apiClient.put<TuplePackResponse>(
      `/packs/${packId}`,
      request,
    );
    return response.data;
  }

  /**
   * Delete a tuple pack and all its tuples.
   */
  static async deletePack(packId: string): Promise<void> {
    await apiClient.delete(`/packs/${packId}`);
  }

  /**
   * Export a tuple pack (pack + tuples + data profile) as a ZIP download.
   */
  static async exportPack(packId: string, packName?: string): Promise<void> {
    const response = await apiClient.get(`/packs/${packId}/export`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/zip' });
    const safeName = (packName || packId).replace(/[^a-zA-Z0-9_-]/g, '_');
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}_export.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Search packs by keyword.
   */
  static async searchPacks(
    packId: string,
    query: string,
  ): Promise<TuplePackListResponse> {
    const response = await apiClient.get<TuplePackListResponse>(
      `/packs/${packId}/search`,
      { params: { q: query } },
    );
    return response.data;
  }

  /**
   * Upload a CSV to auto-populate a pack's data profile.
   */
  static async uploadProfileCSV(
    packId: string,
    file: File,
  ): Promise<TuplePackResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<TuplePackResponse>(
      `/packs/${packId}/profile-from-csv`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data;
  }

  // -----------------------------------------------------------------------
  // Custom Tuples
  // -----------------------------------------------------------------------

  /**
   * Create (and LLM-generate) a new custom tuple.
   */
  static async createTuple(
    request: CreateTupleRequest,
  ): Promise<CustomTupleResponse> {
    const response = await apiClient.post<CustomTupleResponse>(
      '/tuples',
      request,
    );
    return response.data;
  }

  /**
   * List tuples belonging to a specific pack.
   */
  static async listTuplesByPack(
    packId: string,
    params: { status?: string | undefined; offset?: number; limit?: number } = {},
  ): Promise<CustomTupleListResponse> {
    const qp = new URLSearchParams();
    if (params.status) qp.append('status', params.status);
    if (params.offset !== undefined) qp.append('offset', String(params.offset));
    if (params.limit !== undefined) qp.append('limit', String(params.limit));

    const url = `/packs/${packId}/tuples${qp.toString() ? `?${qp.toString()}` : ''}`;
    const response = await apiClient.get<CustomTupleListResponse>(url);
    return response.data;
  }

  /**
   * Get a single tuple by ID.
   */
  static async getTuple(tupleId: string): Promise<CustomTupleResponse> {
    const response = await apiClient.get<CustomTupleResponse>(
      `/tuples/${tupleId}`,
    );
    return response.data;
  }

  /**
   * Update a custom tuple.
   */
  static async updateTuple(
    tupleId: string,
    request: UpdateTupleRequest,
  ): Promise<CustomTupleResponse> {
    const response = await apiClient.put<CustomTupleResponse>(
      `/tuples/${tupleId}`,
      request,
    );
    return response.data;
  }

  /**
   * Regenerate a tuple – re-run LLM generation with existing description.
   */
  static async regenerateTuple(
    tupleId: string,
  ): Promise<CustomTupleResponse> {
    const response = await apiClient.post<CustomTupleResponse>(
      `/tuples/${tupleId}/regenerate`,
    );
    return response.data;
  }

  /**
   * Delete a tuple.
   */
  static async deleteTuple(tupleId: string): Promise<void> {
    await apiClient.delete(`/tuples/${tupleId}`);
  }

  // -----------------------------------------------------------------------
  // Execution
  // -----------------------------------------------------------------------

  /**
   * Execute all active tuples in a pack against an uploaded CSV file.
   */
  static async executeDashboard(
    packId: string,
    csvFile: File,
  ): Promise<DashboardExecutionResponse> {
    const formData = new FormData();
    formData.append('pack_id', packId);
    formData.append('file', csvFile);

    const response = await apiClient.post<DashboardExecutionResponse>(
      '/execute',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data;
  }

  // -----------------------------------------------------------------------
  // Chart Rendering (server-side HD image generation)
  // -----------------------------------------------------------------------

  /**
   * Render a high-definition chart image server-side.
   *
   * Sends query result data + visualization config to the VisualEngine,
   * which renders the chart using the appropriate backend (Plotly/Matplotlib)
   * and returns a base64-encoded image.
   */
  static async renderChart(
    request: ChartRenderRequest,
  ): Promise<ChartRenderResponse> {
    const response = await apiClient.post<ChartRenderResponse>(
      '/render-chart',
      request,
    );
    return response.data;
  }
}
