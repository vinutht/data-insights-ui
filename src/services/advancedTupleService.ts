import axios from 'axios';
import type {
  CreateAdvancedTupleRequest,
  UpdateAdvancedTupleRequest,
  CustomTupleResponse,
  CreateDatasetRequest,
  UpdateDatasetRequest,
  DatasetSpecResponse,
  DatasetSpecListResponse,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Base URL resolution (mirrors customDashboardService.ts)
// ---------------------------------------------------------------------------

const getBaseUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (apiUrl) {
    return apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  }
  return 'http://localhost:5000';
};

const BASE_URL = getBaseUrl();
const ADVANCED_BASE = `${BASE_URL}/api/v1/custom-dashboard/advanced`;

// ---------------------------------------------------------------------------
// Axios instance for the /advanced sub-path
// ---------------------------------------------------------------------------

const advancedClient = axios.create({
  baseURL: ADVANCED_BASE,
  timeout: 120_000,
  headers: { 'Content-Type': 'application/json' },
});

advancedClient.interceptors.request.use(
  (config) => {
    console.log(`[Advanced Tuple] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[Advanced Tuple] Request error:', error);
    return Promise.reject(error);
  },
);

advancedClient.interceptors.response.use(
  (response) => {
    console.log(
      `[Advanced Tuple] Response ${response.status} from ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    console.error(
      '[Advanced Tuple] Response error:',
      error.response?.data || error.message,
    );
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Error class (reuses pattern from customDashboardService.ts)
// ---------------------------------------------------------------------------

export class AdvancedTupleError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string,
    public details?: Record<string, any>,
  ) {
    super(message);
    this.name = 'AdvancedTupleError';
  }

  static fromAxiosError(error: any): AdvancedTupleError {
    if (error instanceof AdvancedTupleError) return error;
    if (axios.isAxiosError(error)) {
      const data = error.response?.data;
      return new AdvancedTupleError(
        data?.detail || data?.message || error.message || 'Unknown error',
        error.response?.status,
        data?.code,
        data,
      );
    }
    return new AdvancedTupleError(
      error instanceof Error ? error.message : String(error),
    );
  }
}

// ---------------------------------------------------------------------------
// Service class – all static methods
// ---------------------------------------------------------------------------

export class AdvancedTupleService {
  // -----------------------------------------------------------------------
  // Advanced Tuple CRUD
  // -----------------------------------------------------------------------

  /**
   * Create a fully hand-coded tuple (SQL or DECLARATIVE).
   * No LLM involved — all fields provided by the user.
   */
  static async createAdvancedTuple(
    request: CreateAdvancedTupleRequest,
  ): Promise<CustomTupleResponse> {
    const response = await advancedClient.post<CustomTupleResponse>(
      '/tuples',
      request,
    );
    return response.data;
  }

  /**
   * Update a manually-authored tuple.
   * Only non-null fields in the request body are applied.
   */
  static async updateAdvancedTuple(
    tupleId: string,
    request: UpdateAdvancedTupleRequest,
  ): Promise<CustomTupleResponse> {
    const response = await advancedClient.put<CustomTupleResponse>(
      `/tuples/${tupleId}`,
      request,
    );
    return response.data;
  }

  // -----------------------------------------------------------------------
  // Dataset Spec CRUD
  // -----------------------------------------------------------------------

  /**
   * Create a dataset specification in a pack.
   */
  static async createDataset(
    request: CreateDatasetRequest,
  ): Promise<DatasetSpecResponse> {
    const response = await advancedClient.post<DatasetSpecResponse>(
      '/datasets',
      request,
    );
    return response.data;
  }

  /**
   * Get a single dataset specification by ID.
   */
  static async getDataset(datasetId: string): Promise<DatasetSpecResponse> {
    const response = await advancedClient.get<DatasetSpecResponse>(
      `/datasets/${datasetId}`,
    );
    return response.data;
  }

  /**
   * List all dataset specifications in a pack.
   */
  static async listDatasetsByPack(
    packId: string,
    params: { status?: string } = {},
  ): Promise<DatasetSpecListResponse> {
    const qp = new URLSearchParams();
    if (params.status) qp.append('status', params.status);

    const url = `/packs/${packId}/datasets${qp.toString() ? `?${qp.toString()}` : ''}`;
    const response = await advancedClient.get<DatasetSpecListResponse>(url);
    return response.data;
  }

  /**
   * Update a dataset specification.
   * If steps or output are provided, structural validation is re-run.
   */
  static async updateDataset(
    datasetId: string,
    request: UpdateDatasetRequest,
  ): Promise<DatasetSpecResponse> {
    const response = await advancedClient.put<DatasetSpecResponse>(
      `/datasets/${datasetId}`,
      request,
    );
    return response.data;
  }

  /**
   * Delete a dataset specification.
   * If force=true and active tuples reference it, those tuples are archived.
   */
  static async deleteDataset(
    datasetId: string,
    force: boolean = false,
  ): Promise<{ success: boolean; message: string }> {
    const qp = force ? '?force=true' : '';
    const response = await advancedClient.delete<{
      success: boolean;
      message: string;
    }>(`/datasets/${datasetId}${qp}`);
    return response.data;
  }
}
