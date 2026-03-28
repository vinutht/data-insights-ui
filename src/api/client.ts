import axios, { AxiosInstance, AxiosResponse } from 'axios';
import type { 
  InsightTupleCollection, 
  QueryExecutionResponse, 
  DatasetInfo,
  UploadResponse,
  ExecuteTupleResponse
} from '@/types';

class DataInsightsAPI {
  private client: AxiosInstance;

  constructor(baseURL: string = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000') {
    this.client = axios.create({
      baseURL,
      timeout: 120000, // 2 minutes timeout for uploads
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Fetch insight tuples for a specific dataset
  async getInsightTuples(datasetId: string): Promise<InsightTupleCollection> {
    const response: AxiosResponse<InsightTupleCollection> = await this.client.get(
      `/api/insights/${datasetId}`
    );
    return response.data;
  }

  // Load insight tuples from a JSON file (REMOVED - was calling /api/insights/file?path=)
  // This method made calls to endpoints that are no longer needed
  // async loadInsightTuplesFromFile(filePath: string): Promise<InsightTupleCollection> {
  //   const response: AxiosResponse<InsightTupleCollection> = await this.client.get(
  //     `/api/insights/file?path=${encodeURIComponent(filePath)}`
  //   );
  //   return response.data;
  // }

  // Execute a SQL query from an insight tuple
  async executeQuery(sqlQuery: string, datasetId?: string): Promise<QueryExecutionResponse> {
    const response: AxiosResponse<QueryExecutionResponse> = await this.client.post(
      '/api/query/execute',
      {
        query: sqlQuery,
        dataset_id: datasetId,
      }
    );
    return response.data;
  }

  // Get available datasets
  async getDatasets(): Promise<DatasetInfo[]> {
    const response: AxiosResponse<DatasetInfo[]> = await this.client.get('/api/datasets');
    return response.data;
  }

  // Upload a CSV file for processing
  async uploadCSV(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
    console.log(`[API Client] Uploading CSV file: ${file.name}, size: ${file.size} bytes`);
    const formData = new FormData();
    formData.append('file', file);

    const response: AxiosResponse<UploadResponse> = await this.client.post(
      '/api/v1/upload/csv',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes timeout
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const progress = (progressEvent.loaded / progressEvent.total) * 100;
            console.log(`[API Client] Upload progress: ${progress.toFixed(1)}%`);
            onProgress(progress);
          }
        },
      }
    );
    console.log(`[API Client] Upload successful, response status: ${response.status}`);
    return response.data;
  }

  // Upload a new CSV file for processing
  async uploadDataset(file: File): Promise<DatasetInfo> {
    const formData = new FormData();
    formData.append('file', file);

    const response: AxiosResponse<DatasetInfo> = await this.client.post(
      '/api/datasets/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  // Trigger regeneration of insight tuples for a dataset
  async refreshInsights(datasetId: string, numInsights?: number): Promise<InsightTupleCollection> {
    const response: AxiosResponse<InsightTupleCollection> = await this.client.post(
      '/api/insights/refresh',
      {
        dataset_id: datasetId,
        num_insights: numInsights,
      }
    );
    return response.data;
  }

  // Get processed data for a specific insight
  async getInsightData(tupleId: number): Promise<any[]> {
    const response: AxiosResponse<{ data: any[] }> = await this.client.get(
      `/api/insights/${tupleId}/data`
    );
    return response.data.data;
  }

  // Health check endpoint
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response: AxiosResponse<{ status: string; timestamp: string }> = await this.client.get(
      '/api/v1/health'
    );
    return response.data;
  }

  // Execute insight tuple - NEW API
  async executeTuple(uploadId: string, insightId: number): Promise<ExecuteTupleResponse> {
    console.log(`[API Client] Executing tuple ${insightId} for upload ${uploadId}`);
    
    const response: AxiosResponse<ExecuteTupleResponse> = await this.client.post(
      '/api/v1/execute/tuple',
      {
        upload_id: uploadId,
        insight_id: insightId,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': import.meta.env.VITE_API_KEY || 'default-api-key',
        },
        timeout: 60000, // 1 minute timeout for tuple execution
      }
    );
    
    console.log(`[API Client] Tuple execution successful, response status: ${response.status}`);
    return response.data;
  }
}

// Mock data for development/testing when backend is not available
export const mockInsightTuples: InsightTupleCollection = {
  metadata: {
    source_file: "input/sample_sales_data.csv",
    generated_tuples: 2,
    generation_timestamp: "2025-09-05T13:47:37.357694"
  },
  insight_tuples: [
    {
      id: 1,
      question: "What is the total revenue by region, and which region has the highest revenue?",
      sql_query: "SELECT region, SUM(revenue) AS total_revenue FROM data_table GROUP BY region ORDER BY total_revenue DESC",
      summary_template: "The region '{region}' has the highest total revenue of ${total_revenue:,.2f}.",
      summary_sql: "SELECT region, SUM(revenue) AS total_revenue FROM data_table GROUP BY region ORDER BY total_revenue DESC LIMIT 1",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "bar",
        x_axis_column: "region",
        y_axis_column: "total_revenue",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Total Revenue by Region",
        color_column: null,
        size_column: null
      }
    },
    {
      id: 2,
      question: "How do product sales quantities vary across different categories?",
      sql_query: "SELECT category, SUM(quantity_sold) AS total_quantity_sold FROM data_table GROUP BY category ORDER BY total_quantity_sold DESC",
      summary_template: "The category '{category}' has sold a total of {total_quantity_sold} units.",
      summary_sql: "SELECT category, SUM(quantity_sold) AS total_quantity_sold FROM data_table GROUP BY category",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "bar",
        x_axis_column: "category",
        y_axis_column: "total_quantity_sold",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Quantity Sold by Category",
        color_column: null,
        size_column: null
      }
    }
  ]
};

export const mockQueryResponse: QueryExecutionResponse = {
  success: true,
  data: [
    { region: "North America", total_revenue: 45567.88 },
    { region: "Europe", total_revenue: 38776.22 },
    { region: "Asia", total_revenue: 42988.45 }
  ],
  execution_time: 0.045,
  row_count: 3
};

// Create a singleton instance
export const apiClient = new DataInsightsAPI();

// Mock API client for development
export class MockDataInsightsAPI {
  async getInsightTuples(datasetId: string): Promise<InsightTupleCollection> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockInsightTuples;
  }

  async executeQuery(sqlQuery: string): Promise<QueryExecutionResponse> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockQueryResponse;
  }

  async getDatasets(): Promise<DatasetInfo[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return [
      {
        id: "sample_sales",
        name: "Sample Sales Data",
        file_path: "input/sample_sales_data.csv",
        upload_date: "2025-09-05T10:00:00Z",
        row_count: 20,
        column_count: 8,
        file_size: 2048,
        insights_available: true
      },
      {
        id: "device_subscriptions",
        name: "Device Subscriptions Report",
        file_path: "input/Device_Subscriptions_Report_1753803420949.csv",
        upload_date: "2025-09-05T09:30:00Z",
        row_count: 137,
        column_count: 11,
        file_size: 15360,
        insights_available: true
      }
    ];
  }

  // Mock health check (simulates /api/v1/health endpoint)
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return {
      status: "ok",
      timestamp: new Date().toISOString()
    };
  }

  // Mock methods for compatibility
  async getInsightData(tupleId: number): Promise<any[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    // Return mock data based on tuple ID
    const mockData = this.generateMockChartData(tupleId);
    return mockData.data;
  }

  async uploadDataset(file: File): Promise<DatasetInfo> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      id: `dataset_${Date.now()}`,
      name: file.name.replace('.csv', ''),
      file_path: `uploads/${file.name}`,
      upload_date: new Date().toISOString(),
      row_count: 100,
      column_count: 5,
      file_size: file.size,
      insights_available: true
    };
  }

  async refreshInsights(datasetId: string, numInsights?: number): Promise<InsightTupleCollection> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return mockInsightTuples;
  }

  // Mock loadInsightTuplesFromFile (REMOVED - was calling /api/insights/file?path=)
  // async loadInsightTuplesFromFile(filePath: string): Promise<InsightTupleCollection> {
  //   await new Promise(resolve => setTimeout(resolve, 500));
  //   return mockInsightTuples;
  // }

  // Mock execute tuple implementation
  async executeTuple(uploadId: string, insightId: number): Promise<ExecuteTupleResponse> {
    console.log(`[Mock API] Executing tuple ${insightId} for upload ${uploadId}`);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate mock execution response based on insight ID
    const mockExecutionId = `exec_${Date.now()}_${insightId}`;
    const timestamp = new Date().toISOString();
    
    // Mock data based on the insight type
    const mockData = this.generateMockChartData(insightId);
    
    return {
      success: true,
      message: `Successfully executed insight tuple ${insightId}`,
      timestamp,
      execution_id: mockExecutionId,
      main_query_result: {
        columns: mockData.columns,
        data: mockData.data,
        row_count: mockData.data.length,
        execution_time_ms: 45.7,
      },
      summary_query_result: {
        columns: ['summary_value'],
        data: [{ summary_value: mockData.summaryValue }],
        row_count: 1,
        execution_time_ms: 12.3,
      },
      processed_summary: mockData.processedSummary,
      visualization_data: {
        chart_type: mockData.chartType,
        chart_config: {
          x_axis: mockData.xAxis,
          y_axis: mockData.yAxis,
          title: mockData.title,
          x_title: mockData.xTitle,
          y_title: mockData.yTitle,
        },
        chart_data: mockData.data,
      },
      execution_timestamp: timestamp,
    };
  }

  private generateMockChartData(insightId: number): {
    chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'histogram';
    xAxis: string;
    yAxis: string;
    title: string;
    xTitle: string;
    yTitle: string;
    columns: string[];
    data: Record<string, any>[];
    summaryValue: number;
    processedSummary: string;
  } {
    const dataVariations = [
      {
        chartType: 'bar' as const,
        xAxis: 'region',
        yAxis: 'total_revenue',
        title: 'Total Revenue by Region',
        xTitle: 'Region',
        yTitle: 'Revenue ($)',
        columns: ['region', 'total_revenue'],
        data: [
          { region: 'North America', total_revenue: 45567.88 },
          { region: 'Europe', total_revenue: 38776.22 },
          { region: 'Asia', total_revenue: 42988.45 },
          { region: 'South America', total_revenue: 28443.67 }
        ],
        summaryValue: 45567.88,
        processedSummary: 'North America has the highest total revenue of $45,567.88.'
      },
      {
        chartType: 'pie' as const,
        xAxis: 'category',
        yAxis: 'total_quantity_sold',
        title: 'Quantity Sold by Category',
        xTitle: 'Category',
        yTitle: 'Quantity',
        columns: ['category', 'total_quantity_sold'],
        data: [
          { category: 'Electronics', total_quantity_sold: 1250 },
          { category: 'Clothing', total_quantity_sold: 980 },
          { category: 'Books', total_quantity_sold: 756 },
          { category: 'Home & Garden', total_quantity_sold: 634 }
        ],
        summaryValue: 1250,
        processedSummary: 'Electronics category has sold a total of 1,250 units.'
      },
      {
        chartType: 'line' as const,
        xAxis: 'month',
        yAxis: 'sales_growth',
        title: 'Monthly Sales Growth',
        xTitle: 'Month',
        yTitle: 'Growth (%)',
        columns: ['month', 'sales_growth'],
        data: [
          { month: 'Jan', sales_growth: 12.5 },
          { month: 'Feb', sales_growth: 15.2 },
          { month: 'Mar', sales_growth: 18.7 },
          { month: 'Apr', sales_growth: 22.1 },
          { month: 'May', sales_growth: 19.8 },
          { month: 'Jun', sales_growth: 25.3 }
        ],
        summaryValue: 25.3,
        processedSummary: 'June showed the highest sales growth at 25.3%.'
      },
      {
        chartType: 'scatter' as const,
        xAxis: 'price',
        yAxis: 'sales_volume',
        title: 'Price vs Sales Volume',
        xTitle: 'Price ($)',
        yTitle: 'Sales Volume',
        columns: ['price', 'sales_volume'],
        data: [
          { price: 10.99, sales_volume: 850 },
          { price: 15.49, sales_volume: 720 },
          { price: 22.99, sales_volume: 580 },
          { price: 29.99, sales_volume: 450 },
          { price: 39.99, sales_volume: 320 },
          { price: 49.99, sales_volume: 180 }
        ],
        summaryValue: 850,
        processedSummary: 'Lower-priced items show higher sales volume, with $10.99 items selling 850 units.'
      },
      {
        chartType: 'histogram' as const,
        xAxis: 'age_group',
        yAxis: 'frequency',
        title: 'Customer Age Distribution',
        xTitle: 'Age Group',
        yTitle: 'Frequency',
        columns: ['age_group', 'frequency'],
        data: [
          { age_group: '18-25', frequency: 120 },
          { age_group: '26-35', frequency: 230 },
          { age_group: '36-45', frequency: 180 },
          { age_group: '46-55', frequency: 150 },
          { age_group: '56-65', frequency: 90 },
          { age_group: '65+', frequency: 45 }
        ],
        summaryValue: 230,
        processedSummary: 'The 26-35 age group represents the largest customer segment with 230 customers.'
      }
    ];

    // Cycle through variations based on insight ID, with fallback to first item
    const index = insightId % dataVariations.length;
    return dataVariations[index]!;
  }
}

export const mockApiClient = new MockDataInsightsAPI();

// Function to get the appropriate API client
export const getApiClient = (): DataInsightsAPI | MockDataInsightsAPI => {
  const enableMockData = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';
  
  // Use real API client unless explicitly set to use mock data
  return enableMockData ? mockApiClient : apiClient;
};
