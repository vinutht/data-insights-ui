import { useQuery, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import {
  AdvancedTupleService,
  AdvancedTupleError,
} from '@/services/advancedTupleService';
import { useCustomDashboardStore } from '@/store/customDashboardStore';
import { customDashboardQueryKeys } from '@/hooks/useCustomDashboard';
import type {
  CreateAdvancedTupleRequest,
  UpdateAdvancedTupleRequest,
  CreateDatasetRequest,
  UpdateDatasetRequest,
  DatasetSpec,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Query key factory — advanced / dataset queries
// ---------------------------------------------------------------------------

export const advancedQueryKeys = {
  datasets: ['advanced', 'datasets'] as const,
  datasetsByPack: (packId: string, status?: string) =>
    ['advanced', 'datasets', 'by-pack', packId, { status }] as const,
  datasetDetail: (datasetId: string) =>
    ['advanced', 'datasets', datasetId] as const,
};

// ---------------------------------------------------------------------------
// Helpers – delayed invalidation (same pattern as useCustomDashboard.ts)
// ---------------------------------------------------------------------------

const OPENSEARCH_REFRESH_DELAY_MS = 1500;

const invalidateAfterDelay = (
  queryClient: ReturnType<typeof useQueryClient>,
  queryKeys: QueryKey[],
  delayMs: number = OPENSEARCH_REFRESH_DELAY_MS,
) => {
  setTimeout(() => {
    queryKeys.forEach((key) =>
      queryClient.invalidateQueries({ queryKey: key }),
    );
  }, delayMs);
};

// =========================================================================
// Advanced Tuple Mutation Hooks
// =========================================================================

/**
 * Create a fully hand-coded tuple (SQL or DECLARATIVE). No LLM.
 */
export const useCreateAdvancedTuple = () => {
  const queryClient = useQueryClient();
  const { addTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (request: CreateAdvancedTupleRequest) =>
      AdvancedTupleService.createAdvancedTuple(request),
    onSuccess: (response) => {
      if (response.success) {
        addTuple(response.data);
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.tuples,
          customDashboardQueryKeys.packs, // tuple_count changes
        ]);
      }
    },
    onError: (error) => {
      const err = AdvancedTupleError.fromAxiosError(error);
      setError(err.message);
    },
  });
};

/**
 * Update a manually-authored tuple.
 */
export const useUpdateAdvancedTuple = () => {
  const queryClient = useQueryClient();
  const { updateTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({
      tupleId,
      request,
    }: {
      tupleId: string;
      request: UpdateAdvancedTupleRequest;
    }) => AdvancedTupleService.updateAdvancedTuple(tupleId, request),
    onSuccess: (response, { tupleId }) => {
      if (response.success) {
        updateTuple(tupleId, response.data);
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.tupleDetail(tupleId),
          customDashboardQueryKeys.tuples,
        ]);
      }
    },
    onError: (error) => {
      const err = AdvancedTupleError.fromAxiosError(error);
      setError(err.message);
    },
  });
};

// =========================================================================
// Dataset Query Hooks
// =========================================================================

/**
 * List all datasets in a pack.
 */
export const useDatasetsByPack = (
  packId: string,
  status?: string,
  enabled: boolean = true,
) => {
  const { setDatasets, setError } = useCustomDashboardStore();

  return useQuery({
    queryKey: advancedQueryKeys.datasetsByPack(packId, status),
    queryFn: async () => {
      try {
        const response = await AdvancedTupleService.listDatasetsByPack(
          packId,
          status != null ? { status } : {},
        );
        if (response.success) {
          setDatasets(response.data);
          return { datasets: response.data, totalCount: response.total_count };
        }
        throw new Error(response.message || 'Failed to fetch datasets');
      } catch (error) {
        const err = AdvancedTupleError.fromAxiosError(error);
        setError(err.message);
        throw err;
      }
    },
    enabled: enabled && !!packId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

/**
 * Fetch a single dataset by ID.
 */
export const useDataset = (
  datasetId: string,
  enabled: boolean = true,
) => {
  return useQuery({
    queryKey: advancedQueryKeys.datasetDetail(datasetId),
    queryFn: async () => {
      const response = await AdvancedTupleService.getDataset(datasetId);
      if (response.success) return response.data;
      throw new Error(response.message || 'Failed to fetch dataset');
    },
    enabled: enabled && !!datasetId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

// =========================================================================
// Dataset Mutation Hooks
// =========================================================================

/**
 * Create a new dataset specification in a pack.
 */
export const useCreateDataset = () => {
  const queryClient = useQueryClient();
  const { addDataset, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (request: CreateDatasetRequest) =>
      AdvancedTupleService.createDataset(request),
    onSuccess: (response) => {
      if (response.success) {
        addDataset(response.data);
        invalidateAfterDelay(queryClient, [
          advancedQueryKeys.datasets,
        ]);
      }
    },
    onError: (error) => {
      const err = AdvancedTupleError.fromAxiosError(error);
      setError(err.message);
    },
  });
};

/**
 * Update a dataset specification.
 */
export const useUpdateDataset = () => {
  const queryClient = useQueryClient();
  const { updateDatasetInStore, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({
      datasetId,
      request,
    }: {
      datasetId: string;
      request: UpdateDatasetRequest;
    }) => AdvancedTupleService.updateDataset(datasetId, request),
    onSuccess: (response, { datasetId }) => {
      if (response.success) {
        updateDatasetInStore(datasetId, response.data);
        invalidateAfterDelay(queryClient, [
          advancedQueryKeys.datasetDetail(datasetId),
          advancedQueryKeys.datasets,
        ]);
      }
    },
    onError: (error) => {
      const err = AdvancedTupleError.fromAxiosError(error);
      setError(err.message);
    },
  });
};

/**
 * Delete a dataset specification (with referential integrity check).
 */
export const useDeleteDataset = () => {
  const queryClient = useQueryClient();
  const { removeDataset, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({
      datasetId,
      force = false,
    }: {
      datasetId: string;
      force?: boolean;
    }) => AdvancedTupleService.deleteDataset(datasetId, force),
    onSuccess: (_data, { datasetId }) => {
      removeDataset(datasetId);
      invalidateAfterDelay(queryClient, [
        advancedQueryKeys.datasets,
        customDashboardQueryKeys.tuples, // tuples may have been archived
      ]);
    },
    onError: (error) => {
      const err = AdvancedTupleError.fromAxiosError(error);
      setError(err.message);
    },
  });
};
