import { useQuery, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import {
  CustomDashboardService,
  CustomDashboardError,
} from '@/services/customDashboardService';
import { useCustomDashboardStore } from '@/store/customDashboardStore';
import type {
  CreateTuplePackRequest,
  UpdateTuplePackRequest,
  CreateTupleRequest,
  UpdateTupleRequest,
  TuplePack,
  CustomTuple,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Query key factory
// ---------------------------------------------------------------------------

export const customDashboardQueryKeys = {
  all: ['custom-dashboard'] as const,

  // Packs
  packs: ['custom-dashboard', 'packs'] as const,
  packList: (status?: string, offset?: number, limit?: number) =>
    ['custom-dashboard', 'packs', 'list', { status, offset, limit }] as const,
  packDetail: (packId: string) =>
    ['custom-dashboard', 'packs', packId] as const,

  // Tuples
  tuples: ['custom-dashboard', 'tuples'] as const,
  tuplesByPack: (
    packId: string,
    status?: string,
    offset?: number,
    limit?: number,
  ) =>
    [
      'custom-dashboard',
      'tuples',
      'by-pack',
      packId,
      { status, offset, limit },
    ] as const,
  tupleDetail: (tupleId: string) =>
    ['custom-dashboard', 'tuples', tupleId] as const,

  // Execution
  execution: (packId: string) =>
    ['custom-dashboard', 'execution', packId] as const,
};

// ---------------------------------------------------------------------------
// Helpers – delayed invalidation to let OpenSearch refresh (~1 s default)
// ---------------------------------------------------------------------------

const OPENSEARCH_REFRESH_DELAY_MS = 1500;

/**
 * Invalidate query keys after a short delay so OpenSearch's background
 * refresh has time to make newly-written documents searchable.
 * The Zustand store is updated optimistically **before** this fires,
 * so the UI is already correct.
 */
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
// Pack Query Hooks
// =========================================================================

/**
 * Fetch all tuple packs with optional filtering.
 */
export const useTuplePacks = (
  status?: string,
  offset: number = 0,
  limit: number = 50,
  enabled: boolean = true,
) => {
  const { setPacks, setLoading, setError } = useCustomDashboardStore();

  return useQuery({
    queryKey: customDashboardQueryKeys.packList(status, offset, limit),
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await CustomDashboardService.listPacks({
          status,
          offset,
          limit,
        });

        if (response.success) {
          setPacks(response.data);
          return { packs: response.data, totalCount: response.total_count };
        }
        throw new Error(response.message || 'Failed to fetch tuple packs');
      } catch (error) {
        const dashError = CustomDashboardError.fromAxiosError(error);
        setError(dashError.message);
        throw dashError;
      } finally {
        setLoading(false);
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};

/**
 * Fetch a single tuple pack by ID.
 */
export const useTuplePackDetail = (
  packId: string,
  enabled: boolean = true,
) => {
  const { setSelectedPack, setLoading, setError } =
    useCustomDashboardStore();

  return useQuery({
    queryKey: customDashboardQueryKeys.packDetail(packId),
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await CustomDashboardService.getPack(packId);

        if (response.success) {
          setSelectedPack(response.data);
          return response.data;
        }
        throw new Error(response.message || 'Failed to fetch pack detail');
      } catch (error) {
        const dashError = CustomDashboardError.fromAxiosError(error);
        setError(dashError.message);
        throw dashError;
      } finally {
        setLoading(false);
      }
    },
    enabled: enabled && !!packId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

// =========================================================================
// Pack Mutation Hooks
// =========================================================================

/**
 * Create a new tuple pack.
 */
export const useCreatePack = () => {
  const queryClient = useQueryClient();
  const { addPack, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (request: CreateTuplePackRequest) =>
      CustomDashboardService.createPack(request),
    onSuccess: (response) => {
      if (response.success) {
        addPack(response.data);
        // Delayed invalidation – Zustand already has the new pack
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.packs,
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Update a tuple pack.
 */
export const useUpdatePack = () => {
  const queryClient = useQueryClient();
  const { updatePack, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({
      packId,
      request,
    }: {
      packId: string;
      request: UpdateTuplePackRequest;
    }) => CustomDashboardService.updatePack(packId, request),
    onSuccess: (response, { packId }) => {
      if (response.success) {
        updatePack(packId, response.data);
        // Delayed invalidation – Zustand already has the update
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.packDetail(packId),
          customDashboardQueryKeys.packs,
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Delete a tuple pack (cascade-deletes child tuples).
 */
export const useDeletePack = () => {
  const queryClient = useQueryClient();
  const { removePack, setSelectedPack, setError } =
    useCustomDashboardStore();

  return useMutation({
    mutationFn: (packId: string) =>
      CustomDashboardService.deletePack(packId),
    onSuccess: (_data, packId) => {
      removePack(packId);
      setSelectedPack(null);
      // Delayed invalidation – Zustand already removed the pack
      invalidateAfterDelay(queryClient, [
        customDashboardQueryKeys.packs,
        customDashboardQueryKeys.tuples,
      ]);
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Upload CSV to auto-populate a pack's data profile.
 */
export const useUploadProfileCSV = () => {
  const queryClient = useQueryClient();
  const { updatePack, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({ packId, file }: { packId: string; file: File }) =>
      CustomDashboardService.uploadProfileCSV(packId, file),
    onSuccess: (response, { packId }) => {
      if (response.success) {
        updatePack(packId, response.data);
        // Delayed invalidation – Zustand already has the update
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.packDetail(packId),
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

// =========================================================================
// Tuple Query Hooks
// =========================================================================

/**
 * Fetch tuples belonging to a specific pack.
 */
export const useTuplesByPack = (
  packId: string,
  status?: string,
  offset: number = 0,
  limit: number = 100,
  enabled: boolean = true,
) => {
  const { setTuples, setLoading, setError } = useCustomDashboardStore();

  return useQuery({
    queryKey: customDashboardQueryKeys.tuplesByPack(
      packId,
      status,
      offset,
      limit,
    ),
    queryFn: async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await CustomDashboardService.listTuplesByPack(
          packId,
          { status, offset, limit },
        );

        if (response.success) {
          setTuples(response.data);
          return { tuples: response.data, totalCount: response.total_count };
        }
        throw new Error(response.message || 'Failed to fetch tuples');
      } catch (error) {
        const dashError = CustomDashboardError.fromAxiosError(error);
        setError(dashError.message);
        throw dashError;
      } finally {
        setLoading(false);
      }
    },
    enabled: enabled && !!packId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
};

/**
 * Fetch a single tuple by ID.
 */
export const useTupleDetail = (
  tupleId: string,
  enabled: boolean = true,
) => {
  return useQuery({
    queryKey: customDashboardQueryKeys.tupleDetail(tupleId),
    queryFn: async () => {
      const response = await CustomDashboardService.getTuple(tupleId);
      if (response.success) return response.data;
      throw new Error(response.message || 'Failed to fetch tuple detail');
    },
    enabled: enabled && !!tupleId,
    staleTime: 1 * 60 * 1000,
    retry: 1,
  });
};

// =========================================================================
// Tuple Mutation Hooks
// =========================================================================

/**
 * Create (and LLM-generate) a new custom tuple.
 */
export const useCreateTuple = () => {
  const queryClient = useQueryClient();
  const { addTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (request: CreateTupleRequest) =>
      CustomDashboardService.createTuple(request),
    onSuccess: (response) => {
      if (response.success) {
        addTuple(response.data);
        // Delayed invalidation – Zustand already has the new tuple
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.tuples,
          customDashboardQueryKeys.packs, // tuple_count changes
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Update a custom tuple.
 */
export const useUpdateTuple = () => {
  const queryClient = useQueryClient();
  const { updateTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: ({
      tupleId,
      request,
    }: {
      tupleId: string;
      request: UpdateTupleRequest;
    }) => CustomDashboardService.updateTuple(tupleId, request),
    onSuccess: (response, { tupleId }) => {
      if (response.success) {
        updateTuple(tupleId, response.data);
        // Delayed invalidation – Zustand already has the update
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.tupleDetail(tupleId),
          customDashboardQueryKeys.tuples,
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Regenerate a tuple (re-run LLM).
 */
export const useRegenerateTuple = () => {
  const queryClient = useQueryClient();
  const { updateTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (tupleId: string) =>
      CustomDashboardService.regenerateTuple(tupleId),
    onSuccess: (response, tupleId) => {
      if (response.success) {
        updateTuple(tupleId, response.data);
        // Delayed invalidation – Zustand already has the update
        invalidateAfterDelay(queryClient, [
          customDashboardQueryKeys.tupleDetail(tupleId),
          customDashboardQueryKeys.tuples,
        ]);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

/**
 * Delete a custom tuple.
 */
export const useDeleteTuple = () => {
  const queryClient = useQueryClient();
  const { removeTuple, setError } = useCustomDashboardStore();

  return useMutation({
    mutationFn: (tupleId: string) =>
      CustomDashboardService.deleteTuple(tupleId),
    onSuccess: (_data, tupleId) => {
      removeTuple(tupleId);
      // Delayed invalidation – Zustand already removed the tuple
      invalidateAfterDelay(queryClient, [
        customDashboardQueryKeys.tuples,
        customDashboardQueryKeys.packs, // tuple_count changes
      ]);
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

// =========================================================================
// Execution Mutation Hook
// =========================================================================

/**
 * Execute a tuple pack against an uploaded CSV file.
 */
export const useExecuteDashboard = () => {
  const { setExecutionResults, setLoading, setError } =
    useCustomDashboardStore();

  return useMutation({
    mutationFn: ({ packId, csvFile }: { packId: string; csvFile: File }) =>
      CustomDashboardService.executeDashboard(packId, csvFile),
    onSuccess: (response) => {
      if (response.success) {
        setExecutionResults(response.results);
      }
    },
    onError: (error) => {
      const dashError = CustomDashboardError.fromAxiosError(error);
      setError(dashError.message);
    },
  });
};

// =========================================================================
// Utility Hooks
// =========================================================================

/**
 * Invalidate all custom dashboard queries, forcing a full refresh.
 */
export const useRefreshCustomDashboard = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: customDashboardQueryKeys.all,
    });
};
