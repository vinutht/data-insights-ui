import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartType } from '@/types';

interface ChartProps {
  data: any[];
  chartType: ChartType;
  xAxisColumn: string;
  yAxisColumn?: string | null;
  title?: string;
  xAxisTitle?: string | null;
  yAxisTitle?: string | null;
  width?: number;
  height?: number;
}

// Color palette for charts
const COLORS = [
  '#1976d2', '#dc004e', '#ff9800', '#4caf50', '#9c27b0',
  '#f44336', '#2196f3', '#ffeb3b', '#795548', '#607d8b'
];

const formatValue = (value: any): string => {
  if (typeof value === 'number') {
    if (value > 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value > 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    } else if (value % 1 !== 0) {
      return value.toFixed(2);
    }
    return value.toString();
  }
  return String(value);
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '10px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
      }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ margin: '4px 0', color: entry.color }}>
            {`${entry.dataKey}: ${formatValue(entry.value)}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DynamicChart: React.FC<ChartProps> = ({
  data,
  chartType,
  xAxisColumn,
  yAxisColumn,
  title,
  xAxisTitle,
  yAxisTitle,
  width = 400,
  height = 300,
}) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ 
        width, 
        height, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        border: '2px dashed #ccc',
        borderRadius: '8px',
        color: '#666'
      }}>
        No data available
      </div>
    );
  }

  const renderBarChart = () => {
    const xAxisProps: any = {
      dataKey: xAxisColumn,
      tick: { fontSize: 12 },
      angle: data.length > 5 ? -45 : 0,
      textAnchor: data.length > 5 ? 'end' : 'middle',
      height: data.length > 5 ? 80 : 60
    };

    if (xAxisTitle) {
      xAxisProps.label = { value: xAxisTitle, position: 'insideBottom', offset: -5 };
    }

    const yAxisProps: any = {
      tick: { fontSize: 12 }
    };

    if (yAxisTitle) {
      yAxisProps.label = { value: yAxisTitle, angle: -90, position: 'insideLeft' };
    }

    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {yAxisColumn && (
            <Bar 
              dataKey={yAxisColumn as string} 
              fill={COLORS[0]} 
              radius={[4, 4, 0, 0]}
              name={yAxisColumn.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderLineChart = () => {
    const xAxisProps: any = {
      dataKey: xAxisColumn,
      tick: { fontSize: 12 },
      angle: data.length > 5 ? -45 : 0,
      textAnchor: data.length > 5 ? 'end' : 'middle',
      height: data.length > 5 ? 80 : 60
    };

    if (xAxisTitle) {
      xAxisProps.label = { value: xAxisTitle, position: 'insideBottom', offset: -5 };
    }

    const yAxisProps: any = {
      tick: { fontSize: 12 }
    };

    if (yAxisTitle) {
      yAxisProps.label = { value: yAxisTitle, angle: -90, position: 'insideLeft' };
    }

    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {yAxisColumn && (
            <Line 
              type="monotone" 
              dataKey={yAxisColumn as string} 
              stroke={COLORS[0]} 
              strokeWidth={3}
              dot={{ fill: COLORS[0], strokeWidth: 2, r: 6 }}
              activeDot={{ r: 8, stroke: COLORS[0], strokeWidth: 2 }}
              name={yAxisColumn.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderPieChart = () => {
    // Transform data for pie chart - handle various data formats
    const pieData = data.map((item, index) => {
      // Try to get a numeric value from yAxisColumn or find any numeric column
      let value = 1; // default value
      
      if (yAxisColumn && item[yAxisColumn] !== undefined) {
        const yValue = item[yAxisColumn];
        value = typeof yValue === 'number' ? yValue : parseFloat(String(yValue)) || 1;
      } else {
        // Find first numeric value in the row
        const numericValue = Object.values(item).find(val => typeof val === 'number');
        if (numericValue) {
          value = numericValue as number;
        }
      }

      // Get the label from xAxisColumn
      const label = item[xAxisColumn] !== undefined 
        ? String(item[xAxisColumn]) 
        : `Item ${index + 1}`;

      return {
        name: label,
        value: Math.abs(value), // Ensure positive values for pie chart
        originalData: item,
        color: COLORS[index % COLORS.length]
      };
    }).filter(item => item.value > 0); // Remove zero/negative values

    // If no valid data, show error
    if (pieData.length === 0) {
      return (
        <div style={{ 
          width: '100%', 
          height, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#666'
        }}>
          No valid numeric data for pie chart
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={height}>
        <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            labelLine={true}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={Math.min(height * 0.35, 80)}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: any) => formatValue(value)}
            labelFormatter={(label: any) => String(label)}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            iconType="circle"
            formatter={(value) => String(value).replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderScatterChart = () => {
    const xAxisProps: any = {
      dataKey: xAxisColumn,
      type: "number",
      tick: { fontSize: 12 },
      name: xAxisColumn.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    };

    if (xAxisTitle) {
      xAxisProps.label = { value: xAxisTitle, position: 'insideBottom', offset: -5 };
    }

    const yAxisProps: any = {
      dataKey: yAxisColumn,
      type: "number",
      tick: { fontSize: 12 },
      name: yAxisColumn?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    };

    if (yAxisTitle) {
      yAxisProps.label = { value: yAxisTitle, angle: -90, position: 'insideLeft' };
    }

    return (
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          <Scatter 
            data={data} 
            fill={COLORS[0]}
            name={`${xAxisColumn} vs ${yAxisColumn}`}
          />
        </ScatterChart>
      </ResponsiveContainer>
    );
  };

  const renderHistogram = () => {
    // For histogram, we need to create bins from the data
    const values = data.map(item => item[xAxisColumn]).filter(val => typeof val === 'number');
    
    if (values.length === 0) {
      return (
        <div style={{ 
          width: '100%', 
          height, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#666'
        }}>
          No numeric data for histogram
        </div>
      );
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.min(10, Math.ceil(Math.sqrt(values.length)));
    const binWidth = (max - min) / binCount;

    const bins = Array.from({ length: binCount }, (_, i) => {
      const binStart = min + i * binWidth;
      const binEnd = min + (i + 1) * binWidth;
      const count = values.filter(val => val >= binStart && (i === binCount - 1 ? val <= binEnd : val < binEnd)).length;
      
      return {
        range: `${binStart.toFixed(1)}-${binEnd.toFixed(1)}`,
        count,
        binStart,
        binEnd
      };
    });

    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={bins} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="range" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="count" 
            fill={COLORS[0]} 
            radius={[4, 4, 0, 0]}
            name="Frequency"
          />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderHorizontalBarChart = () => {
    // horizontal_bar spec: x = measure (values), y = dimension (categories)
    // Recharts: layout="vertical" with YAxis = category axis, XAxis = value axis
    const yAxisProps: any = {
      dataKey: yAxisColumn || xAxisColumn,
      type: 'category' as const,
      tick: { fontSize: 12 },
      width: 120,
    };

    if (yAxisTitle) {
      yAxisProps.label = { value: yAxisTitle, angle: -90, position: 'insideLeft' };
    }

    const xAxisProps: any = {
      type: 'number' as const,
      tick: { fontSize: 12 },
    };

    if (xAxisTitle) {
      xAxisProps.label = { value: xAxisTitle, position: 'insideBottom', offset: -5 };
    }

    // measure column is the first axis that is NOT the category axis
    const measureKey = xAxisColumn;

    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {measureKey && (
            <Bar
              dataKey={measureKey}
              fill={COLORS[0]}
              radius={[0, 4, 4, 0]}
              name={measureKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return renderBarChart();
      case 'horizontal_bar':
        return renderHorizontalBarChart();
      case 'line':
        return renderLineChart();
      case 'pie':
      case 'donut':
        return renderPieChart();
      case 'scatter':
        return renderScatterChart();
      case 'histogram':
        return renderHistogram();
      default:
        return renderBarChart();
    }
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {title && (
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '10px', 
          fontWeight: 'bold',
          fontSize: '14px',
          color: '#333'
        }}>
          {title}
        </div>
      )}
      {renderChart()}
    </div>
  );
};
