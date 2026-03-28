import type { InsightTupleCollection } from '@/types';

/**
 * Utility functions for loading and processing insight tuple data
 */

// Sample data that mirrors the actual output structure
export const sampleInsightTuples: InsightTupleCollection = {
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

export const deviceSubscriptionsInsightTuples: InsightTupleCollection = {
  metadata: {
    source_file: "input/Device_Subscriptions_Report_1753803420949.csv",
    generated_tuples: 5,
    generation_timestamp: "2025-09-05T13:47:33.160350"
  },
  insight_tuples: [
    {
      id: 1,
      question: "What is the distribution of subscriptions by tier?",
      sql_query: "SELECT Tier, COUNT(*) AS subscription_count FROM data_table GROUP BY Tier ORDER BY subscription_count DESC",
      summary_template: "The tier '{Tier}' has {subscription_count} subscriptions.",
      summary_sql: "SELECT Tier, COUNT(*) AS subscription_count FROM data_table GROUP BY Tier ORDER BY subscription_count DESC",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "bar",
        x_axis_column: "Tier",
        y_axis_column: "subscription_count",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Subscriptions by Tier",
        color_column: null,
        size_column: null
      }
    },
    {
      id: 2,
      question: "How many subscriptions are expiring each month?",
      sql_query: "SELECT DATE_TRUNC('month', STRPTIME(Expiration_Date, '%b %d, %Y')) AS month, COUNT(*) AS expiring_count FROM data_table GROUP BY month ORDER BY month",
      summary_template: "In {month}, there are {expiring_count} subscriptions expiring.",
      summary_sql: "SELECT DATE_TRUNC('month', STRPTIME(Expiration_Date, '%b %d, %Y')) AS month, COUNT(*) AS expiring_count FROM data_table GROUP BY month ORDER BY month",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "line",
        x_axis_column: "month",
        y_axis_column: "expiring_count",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Monthly Expiring Subscriptions",
        color_column: null,
        size_column: null
      }
    },
    {
      id: 3,
      question: "What is the average 'Available' count per subscription type?",
      sql_query: "SELECT Subscription_Type, AVG(Available) AS avg_available FROM data_table GROUP BY Subscription_Type ORDER BY avg_available DESC",
      summary_template: "The average 'Available' count for the subscription type '{Subscription_Type}' is {avg_available:.2f}.",
      summary_sql: "SELECT Subscription_Type, AVG(Available) AS avg_available FROM data_table GROUP BY Subscription_Type",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "bar",
        x_axis_column: "Subscription_Type",
        y_axis_column: "avg_available",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Average 'Available' Count by Subscription Type",
        color_column: null,
        size_column: null
      }
    },
    {
      id: 4,
      question: "Which contracts have the highest number of total subscriptions?",
      sql_query: "SELECT Contract_Id, COUNT(*) AS total_subscriptions FROM data_table WHERE Contract_Id IS NOT NULL GROUP BY Contract_Id ORDER BY total_subscriptions DESC LIMIT 5",
      summary_template: "Contract ID '{Contract_Id}' has {total_subscriptions} total subscriptions.",
      summary_sql: "SELECT Contract_Id, COUNT(*) AS total_subscriptions FROM data_table WHERE Contract_Id IS NOT NULL GROUP BY Contract_Id ORDER BY total_subscriptions DESC LIMIT 5",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "bar",
        x_axis_column: "Contract_Id",
        y_axis_column: "total_subscriptions",
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Top 5 Contracts by Total Subscriptions",
        color_column: null,
        size_column: null
      }
    },
    {
      id: 5,
      question: "What are the key statistics for the 'Total_Count' field?",
      sql_query: "SELECT COUNT(*) AS total_records, AVG(Total_Count) AS mean_total, MIN(Total_Count) AS min_total, MAX(Total_Count) AS max_total, STDDEV(Total_Count) AS total_stddev FROM data_table",
      summary_template: "Total_Count statistics: Mean {mean_total:.2f}, Range {min_total} to {max_total}, Standard Deviation {total_stddev:.2f}.",
      summary_sql: "SELECT AVG(Total_Count) AS mean_total, MIN(Total_Count) AS min_total, MAX(Total_Count) AS max_total, STDDEV(Total_Count) AS total_stddev FROM data_table",
      recommendation_template: "",
      recommendation_sql: "",
      visualization: {
        chart_type: "histogram",
        x_axis_column: "Total_Count",
        y_axis_column: null,
        x_axis_title: null,
        y_axis_title: null,
        chart_title: "Total_Count Distribution",
        color_column: null,
        size_column: null
      }
    }
  ]
};

// Mock data for query results
export const mockQueryResults = {
  // Sales data results
  salesByRegion: [
    { region: "North America", total_revenue: 45567.88 },
    { region: "Europe", total_revenue: 38776.22 },
    { region: "Asia", total_revenue: 42988.45 }
  ],
  salesByCategory: [
    { category: "Electronics", total_quantity_sold: 289 },
    { category: "Sports", total_quantity_sold: 234 },
    { category: "Kitchen", total_quantity_sold: 198 }
  ],
  
  // Device subscriptions results
  subscriptionsByTier: [
    { Tier: "HPE Data Services Res Svc E-LTU", subscription_count: 14 },
    { Tier: "HPE InfoSight Advisory", subscription_count: 12 },
    { Tier: "HPE GreenLake Central", subscription_count: 8 },
    { Tier: "HPE Storage Optimizer", subscription_count: 6 },
    { Tier: "Other Tiers", subscription_count: 97 }
  ],
  subscriptionsExpiring: [
    { month: "2023-04-01", expiring_count: 1 },
    { month: "2023-05-01", expiring_count: 3 },
    { month: "2023-06-01", expiring_count: 2 },
    { month: "2023-07-01", expiring_count: 5 },
    { month: "2023-08-01", expiring_count: 4 }
  ],
  avgAvailableByType: [
    { Subscription_Type: "CENTRAL_COMPUTE", avg_available: 3.39 },
    { Subscription_Type: "STORAGE", avg_available: 2.85 },
    { Subscription_Type: "NETWORK", avg_available: 4.12 },
    { Subscription_Type: "BACKUP", avg_available: 1.95 }
  ]
};

/**
 * Get mock query result based on SQL query pattern matching
 */
export const getMockQueryResult = (sqlQuery: string): any[] => {
  const query = sqlQuery.toLowerCase();
  
  if (query.includes('region') && query.includes('revenue')) {
    return mockQueryResults.salesByRegion;
  } else if (query.includes('category') && query.includes('quantity')) {
    return mockQueryResults.salesByCategory;
  } else if (query.includes('tier') && query.includes('subscription_count')) {
    return mockQueryResults.subscriptionsByTier;
  } else if (query.includes('month') && query.includes('expiring')) {
    return mockQueryResults.subscriptionsExpiring;
  } else if (query.includes('subscription_type') && query.includes('avg_available')) {
    return mockQueryResults.avgAvailableByType;
  }
  
  // Default fallback
  return [
    { label: "Sample A", value: 10 },
    { label: "Sample B", value: 15 },
    { label: "Sample C", value: 8 }
  ];
};

/**
 * Validate insight tuple structure
 */
export const validateInsightTuple = (tuple: any): tuple is InsightTupleCollection => {
  return (
    tuple &&
    typeof tuple === 'object' &&
    'metadata' in tuple &&
    'insight_tuples' in tuple &&
    Array.isArray(tuple.insight_tuples)
  );
};

/**
 * Process template strings with data substitution
 */
export const processTemplate = (template: string, data: Record<string, any>): string => {
  let result = template;
  
  Object.entries(data).forEach(([key, value]) => {
    // Handle formatted placeholders like ${total_revenue:,.2f}
    const formatRegex = new RegExp(`\\$\\{${key}:([^}]+)\\}`, 'g');
    result = result.replace(formatRegex, (match, format) => {
      if (typeof value === 'number') {
        if (format.includes(',')) {
          return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: format.includes('.2f') ? 2 : 0,
          }).format(value);
        }
      }
      return String(value);
    });

    // Handle simple placeholders like {column_name}
    const simpleRegex = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(simpleRegex, String(value));

    // Handle quoted placeholders like '{column_name}'
    const quotedRegex = new RegExp(`'\\{${key}\\}'`, 'g');
    result = result.replace(quotedRegex, `'${String(value)}'`);
  });

  return result;
};
