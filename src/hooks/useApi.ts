import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient, mockApiClient } from '@/api/client';
import type { 
  InsightTupleCollection, 
  QueryExecutionResponse, 
  DatasetInfo,
  UploadResponse,
  ExecuteTupleResponse 
} from '@/types';

const isProduction = import.meta.env.PROD;
const enableMockData = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';
const enableMockUpload = import.meta.env.VITE_ENABLE_MOCK_UPLOAD === 'true';

// Choose API client based on environment
const getApiClient = () => {
  // Use real API client unless explicitly set to use mock data
  const shouldUseMock = enableMockData;
  console.log(`[getApiClient] enableMockData: ${enableMockData}, shouldUseMock: ${shouldUseMock}`);
  console.log(`[getApiClient] Using: ${shouldUseMock ? 'MockDataInsightsAPI' : 'DataInsightsAPI'}`);
  return shouldUseMock ? mockApiClient : apiClient;
};

// Query keys for cache management
export const queryKeys = {
  datasets: ['datasets'] as const,
  insightTuples: (datasetId: string) => ['insight-tuples', datasetId] as const,
  insightData: (tupleId: number) => ['insight-data', tupleId] as const,
  queryExecution: (query: string) => ['query-execution', query] as const,
  executeTuple: (uploadId: string, insightId: number) => ['execute-tuple', uploadId, insightId] as const,
  health: ['health'] as const,
};

// Custom hooks for data fetching
// Removed useDatasets to eliminate calls to /api/datasets endpoint

export const useInsightTuples = (datasetId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: datasetId ? queryKeys.insightTuples(datasetId) : ['insight-tuples', 'none'],
    queryFn: () => {
      if (!datasetId) throw new Error('No dataset selected');
      return getApiClient().getInsightTuples(datasetId);
    },
    enabled: enabled && !!datasetId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

export const useInsightData = (tupleId: number | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: tupleId ? queryKeys.insightData(tupleId) : ['insight-data', 'none'],
    queryFn: () => {
      if (!tupleId) throw new Error('No tuple ID provided');
      return getApiClient().getInsightData(tupleId);
    },
    enabled: enabled && !!tupleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

export const useQueryExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ query, datasetId }: { query: string; datasetId?: string }) => {
      return getApiClient().executeQuery(query, datasetId);
    },
    onSuccess: (data, variables) => {
      // Cache the successful query result
      queryClient.setQueryData(queryKeys.queryExecution(variables.query), data);
    },
    onError: (error) => {
      console.error('Query execution failed:', error);
    },
  });
};

export const useUploadDataset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => {
      return getApiClient().uploadDataset(file);
    },
    onSuccess: () => {
      // Invalidate datasets cache to refresh the list
      queryClient.invalidateQueries({ queryKey: queryKeys.datasets });
    },
    onError: (error) => {
      console.error('Dataset upload failed:', error);
    },
  });
};

export const useRefreshInsights = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ datasetId, numInsights }: { datasetId: string; numInsights?: number }) => {
      return getApiClient().refreshInsights(datasetId, numInsights);
    },
    onSuccess: (data, variables) => {
      // Update the insight tuples cache with new data
      queryClient.setQueryData(queryKeys.insightTuples(variables.datasetId), data);
      
      // Invalidate related insight data queries
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          return query.queryKey[0] === 'insight-data';
        }
      });
    },
    onError: (error) => {
      console.error('Insights refresh failed:', error);
    },
  });
};

export const useHealthCheck = () => {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => getApiClient().healthCheck(),
    refetchInterval: 30000, // Check every 30 seconds
    retry: 1,
    staleTime: 0, // Always fresh
  });
};

// Execute Tuple hooks - NEW API INTEGRATION
export const useExecuteTuple = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ uploadId, insightId }: { uploadId: string; insightId: number }) => {
      console.log(`[Execute Tuple] Executing tuple ${insightId} for upload ${uploadId}`);
      const client = getApiClient();
      console.log(`[Execute Tuple] Using client type: ${client.constructor.name}`);
      return client.executeTuple(uploadId, insightId);
    },
    onSuccess: (data, variables) => {
      console.log(`[Execute Tuple] Successfully executed tuple ${variables.insightId}`);
      // Cache the execution result
      queryClient.setQueryData(['execute-tuple', variables.uploadId, variables.insightId], data);
    },
    onError: (error, variables) => {
      console.error(`[Execute Tuple] Failed to execute tuple ${variables.insightId}:`, error);
    },
  });
};

// Hook for cached tuple execution results
export const useExecuteTupleResult = (uploadId: string | null, insightId: number | null) => {
  return useQuery({
    queryKey: ['execute-tuple', uploadId, insightId],
    queryFn: () => {
      if (!uploadId || !insightId) throw new Error('Upload ID and Insight ID required');
      return getApiClient().executeTuple(uploadId, insightId);
    },
    enabled: !!(uploadId && insightId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};

// Utility hook for loading insight tuples from the output directory - REMOVED
// This hook was making calls to /api/insights/file?path= endpoint
// Replaced with direct upload-based workflow

// Helper hook to preload data
export const usePreloadInsightData = (tupleIds: number[]) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: number[]) => {
      const promises = ids.map(id => 
        queryClient.prefetchQuery({
          queryKey: queryKeys.insightData(id),
          queryFn: () => getApiClient().getInsightData(id),
          staleTime: 5 * 60 * 1000,
        })
      );
      
      await Promise.all(promises);
    },
    onSuccess: () => {
      console.log('Insight data preloaded successfully');
    },
  });
};

// CSV Upload hook with progress tracking
export const useCSVUpload = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      console.log(`[Upload Hook] Starting upload for file: ${file.name}`);
      console.log(`[Upload Hook] enableMockUpload: ${enableMockUpload}`);
      
      if (enableMockUpload) {
        console.log(`[Upload Hook] Using mock upload`);
        // Mock upload for development
        return new Promise<UploadResponse>((resolve) => {
          setTimeout(() => {
            resolve({
              success: true,
              message: `Successfully processed ${file.name} with 6 insights`,
              timestamp: new Date().toISOString(),
              upload_id: `mock-upload-${Date.now()}`,
              table_name: `mock_table_${Date.now()}`,
              insights: [
                {
                  id: 1,
                  question: "What is the total count by category?",
                  sql_query: "SELECT category, COUNT(*) AS total_count FROM data_table GROUP BY category ORDER BY total_count DESC",
                  summary_template: "The category '{category}' has {total_count} items.",
                  summary_sql: "SELECT category, COUNT(*) AS total_count FROM data_table GROUP BY category ORDER BY total_count DESC LIMIT 1",
                  visualization: {
                    chart_type: "bar",
                    x_axis_column: "category",
                    y_axis_column: "total_count",
                    chart_title: "Total Count by Category",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                },
                {
                  id: 2,
                  question: "What is the distribution of values?",
                  sql_query: "SELECT value_range, COUNT(*) AS count FROM data_table GROUP BY value_range ORDER BY count DESC",
                  summary_template: "The value range '{value_range}' appears {count} times.",
                  summary_sql: "SELECT value_range, COUNT(*) AS count FROM data_table GROUP BY value_range ORDER BY count DESC",
                  visualization: {
                    chart_type: "pie",
                    x_axis_column: "value_range",
                    y_axis_column: "count",
                    chart_title: "Value Distribution",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                },
                {
                  id: 3,
                  question: "What are the trends over time?",
                  sql_query: "SELECT date_column, SUM(amount) AS total_amount FROM data_table GROUP BY date_column ORDER BY date_column",
                  summary_template: "On {date_column}, the total amount was {total_amount}.",
                  summary_sql: "SELECT date_column, SUM(amount) AS total_amount FROM data_table GROUP BY date_column ORDER BY date_column",
                  visualization: {
                    chart_type: "line",
                    x_axis_column: "date_column",
                    y_axis_column: "total_amount",
                    chart_title: "Trends Over Time",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                },
                {
                  id: 4,
                  question: "Which regions have the highest performance?",
                  sql_query: "SELECT region, AVG(performance) AS avg_performance FROM data_table GROUP BY region ORDER BY avg_performance DESC",
                  summary_template: "The region '{region}' has an average performance of {avg_performance}.",
                  summary_sql: "SELECT region, AVG(performance) AS avg_performance FROM data_table GROUP BY region ORDER BY avg_performance DESC",
                  visualization: {
                    chart_type: "bar",
                    x_axis_column: "region",
                    y_axis_column: "avg_performance",
                    chart_title: "Average Performance by Region",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                },
                {
                  id: 5,
                  question: "What is the correlation between variables?",
                  sql_query: "SELECT variable_x, variable_y FROM data_table",
                  summary_template: "There is a correlation between variable_x and variable_y.",
                  summary_sql: "SELECT variable_x, variable_y FROM data_table",
                  visualization: {
                    chart_type: "scatter",
                    x_axis_column: "variable_x",
                    y_axis_column: "variable_y",
                    chart_title: "Variable Correlation",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                },
                {
                  id: 6,
                  question: "What is the distribution of key metrics?",
                  sql_query: "SELECT metric_value FROM data_table",
                  summary_template: "The metric values show a normal distribution.",
                  summary_sql: "SELECT metric_value FROM data_table",
                  visualization: {
                    chart_type: "histogram",
                    x_axis_column: "metric_value",
                    y_axis_column: "default_y",
                    chart_title: "Metric Distribution",
                    x_axis_title: null,
                    y_axis_title: null,
                    color_column: null,
                    size_column: null
                  }
                }
              ],
              metadata: {
                row_count: 1000,
                upload_timestamp: new Date().toISOString(),
                file_size_bytes: file.size,
                processing_time_seconds: 30
              }
            });
          }, 3000); // Simulate 3 second processing
        });
      }
      console.log(`[Upload Hook] Using real API client`);
      return apiClient.uploadCSV(file, setUploadProgress);
    },
    onMutate: () => {
      setIsUploading(true);
      setUploadProgress(0);
    },
    onSuccess: (data) => {
      setIsUploading(false);
      setUploadProgress(100);
      // Invalidate datasets cache to refresh the list
      queryClient.invalidateQueries({ queryKey: queryKeys.datasets });
    },
    onError: (error) => {
      setIsUploading(false);
      setUploadProgress(0);
      console.error('CSV upload failed:', error);
    },
  });

  return {
    uploadFile: uploadMutation.mutate,
    isUploading,
    uploadProgress,
    error: uploadMutation.error,
    data: uploadMutation.data,
    reset: uploadMutation.reset,
  };
};
