import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Chip,
  Grid,
  alpha,
} from '@mui/material';
import { Send as SendIcon, Search as SearchIcon, CheckCircle, Timer } from '@mui/icons-material';
import { DynamicChart } from '@/components/charts/DynamicChart';

interface Visualization {
  chart_type: string;
  priority: string;
  rationale: string;
  specification: {
    type: string;
    data: {
      mapping: {
        x_axis: string;
        y_axis: string;
        color?: string;
      };
    };
  };
  data_preview: any[];
}

interface APIResponse {
  status: string;
  request_id: string;
  session_id: string;
  user_query: string;
  execution_time_ms: number;
  intent_classification: {
    primary_intent: string;
    confidence: number;
    entities_extracted: number;
  };
  actions_executed: Array<{
    action: string;
    status: string;
    execution_time_ms: number;
  }>;
  data: {
    rows: any[];
    row_count: number;
    columns: string[];
  };
  visualizations: Visualization[];
  insights: any[];
  metadata: {
    framework_version: string;
    llm_model: string;
    total_actions: number;
    successful_actions: number;
    failed_actions: number;
    visualization_count: number;
    insights_count: number;
  };
}

interface ResearchResult {
  prompt: string;
  response: APIResponse;
  timestamp: Date;
}

export const Research: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ResearchResult[]>([]);
  const [selectedVizIndex, setSelectedVizIndex] = useState<{ [resultIndex: number]: number }>({});

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/v1/nl/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: prompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const data: APIResponse = await response.json();
      
      const newResult: ResearchResult = {
        prompt: prompt,
        response: data,
        timestamp: new Date(),
      };

      setResults([newResult, ...results]);
      setPrompt(''); // Clear the input
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      background: (theme) => theme.palette.mode === 'light' 
        ? 'linear-gradient(to bottom right, #f8fafc 0%, #e0f2f1 100%)' // HPE Green tint
        : 'linear-gradient(to bottom right, #0f172a 0%, #1a2e2a 100%)', // Dark HPE Green tint
    }}>
      {/* Header with Gradient */}
      <Box sx={{ 
        mb: 4,
        p: 3,
        borderRadius: 3,
        background: (theme) => theme.palette.mode === 'light'
          ? 'linear-gradient(135deg, rgba(1, 169, 130, 0.1) 0%, rgba(0, 145, 218, 0.1) 100%)' // HPE Green and Blue
          : 'linear-gradient(135deg, rgba(0, 217, 168, 0.2) 0%, rgba(0, 168, 243, 0.2) 100%)', // Bright HPE colors
        backdropFilter: 'blur(10px)',
        border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
      }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom
          sx={{
            fontWeight: 700,
            background: (theme) => theme.custom.gradients.primary,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1,
          }}
        >
          🔬 Research Lab
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: 'text.secondary',
            fontSize: '1rem',
            fontWeight: 500,
          }}
        >
          Unlock insights from your data with natural language queries
        </Typography>
      </Box>

      {/* Prompt Input Section */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: (theme) => theme.palette.mode === 'light'
            ? 'linear-gradient(to bottom right, #ffffff 0%, #fafafa 100%)'
            : 'linear-gradient(to bottom right, #1e293b 0%, #0f172a 100%)',
          border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          boxShadow: (theme) => theme.palette.mode === 'light'
            ? `0 10px 40px -10px ${alpha(theme.palette.primary.main, 0.2)}`
            : '0 10px 40px -10px rgba(0, 0, 0, 0.5)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: (theme) => theme.palette.mode === 'light'
              ? `0 20px 60px -10px ${alpha(theme.palette.primary.main, 0.3)}`
              : '0 20px 60px -10px rgba(0, 0, 0, 0.7)',
            transform: 'translateY(-2px)',
          },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            label="✨ Enter your research prompt"
            placeholder="Ask me anything about your data... (Press Enter to submit, Shift+Enter for new line)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: '1rem',
                fontWeight: 500,
                background: (theme) => alpha(theme.palette.background.paper, 0.6),
              },
            }}
          />
          
          {error && (
            <Alert 
              severity="error" 
              onClose={() => setError(null)}
              sx={{
                borderRadius: 3,
                animation: 'slideIn 0.3s ease-out',
                '@keyframes slideIn': {
                  from: {
                    opacity: 0,
                    transform: 'translateY(-10px)',
                  },
                  to: {
                    opacity: 1,
                    transform: 'translateY(0)',
                  },
                },
              }}
            >
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => {
                setPrompt('');
                setError(null);
              }}
              disabled={loading || !prompt}
              sx={{
                px: 3,
                py: 1.5,
              }}
            >
              Clear
            </Button>
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
              onClick={handleSubmit}
              disabled={loading || !prompt.trim()}
              sx={{
                px: 4,
                py: 1.5,
                background: (theme) => theme.custom.gradients.primary,
                boxShadow: (theme) => `0 4px 14px 0 ${alpha(theme.palette.primary.main, 0.4)}`,
                '&:hover': {
                  background: (theme) => theme.custom.gradients.primary,
                  boxShadow: (theme) => `0 6px 20px 0 ${alpha(theme.palette.primary.main, 0.6)}`,
                },
              }}
            >
              {loading ? 'Processing...' : '🚀 Submit'}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Results Section */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <Typography 
          variant="h5" 
          gutterBottom
          sx={{
            fontWeight: 700,
            mb: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          📊 Results
        </Typography>

        {results.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              minHeight: '400px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              background: (theme) => theme.palette.mode === 'light'
                ? 'linear-gradient(135deg, rgba(1, 169, 130, 0.05) 0%, rgba(0, 145, 218, 0.05) 100%)'
                : 'linear-gradient(135deg, rgba(0, 217, 168, 0.1) 0%, rgba(0, 168, 243, 0.1) 100%)',
              border: (theme) => `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
            }}
          >
            <SearchIcon 
              sx={{ 
                fontSize: 80, 
                color: 'primary.main', 
                mb: 3,
                opacity: 0.6,
              }} 
            />
            <Typography 
              variant="h5" 
              color="text.primary" 
              gutterBottom
              sx={{ fontWeight: 600 }}
            >
              No results yet
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Submit a prompt above to unlock powerful insights from your data
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {results.map((result, index) => {
              // Map API chart types to DynamicChart component types
              const getChartType = (apiChartType: string): string => {
                const type = apiChartType.toLowerCase();
                if (type === 'horizontal_bar') return 'horizontal_bar';
                if (type.includes('bar')) return 'bar';
                if (type.includes('line')) return 'line';
                if (type.includes('pie')) return 'pie';
                if (type.includes('donut')) return 'donut';
                if (type.includes('scatter')) return 'scatter';
                if (type.includes('histogram')) return 'histogram';
                if (type.includes('area')) return 'line'; // Area charts can use line chart
                if (type.includes('box')) return 'bar'; // Box plots can use bar as fallback
                if (type.includes('heatmap')) return 'bar'; // Heatmap fallback
                if (type.includes('radar')) return 'line'; // Radar fallback
                if (type.includes('treemap')) return 'bar'; // Treemap fallback
                if (type.includes('sankey')) return 'bar'; // Sankey fallback
                if (type.includes('violin')) return 'bar'; // Violin fallback
                return 'bar'; // Default fallback
              };

              // Get the currently selected visualization index for this result
              const currentVizIndex = selectedVizIndex[index] ?? 
                result.response.visualizations.findIndex((viz) => viz.priority === 'high');
              
              const currentViz = result.response.visualizations[currentVizIndex];
              const chartType = currentViz ? getChartType(currentViz.chart_type) : 'bar';

              // Handler to switch visualizations
              const handleVizChange = (vizIndex: number) => {
                setSelectedVizIndex(prev => ({
                  ...prev,
                  [index]: vizIndex
                }));
              };

              return (
                <Paper
                  key={index}
                  sx={{
                    p: 4,
                    background: (theme) => theme.palette.mode === 'light'
                      ? 'linear-gradient(to bottom right, #ffffff 0%, #fafafa 100%)'
                      : 'linear-gradient(to bottom right, #1e293b 0%, #0f172a 100%)',
                    border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    overflow: 'hidden',
                    position: 'relative',
                    animation: 'fadeInUp 0.5s ease-out',
                    animationDelay: `${index * 0.1}s`,
                    animationFillMode: 'both',
                    '@keyframes fadeInUp': {
                      from: {
                        opacity: 0,
                        transform: 'translateY(20px)',
                      },
                      to: {
                        opacity: 1,
                        transform: 'translateY(0)',
                      },
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: (theme) => theme.custom.gradients.primary,
                    },
                  }}
                >
                  {/* Header with Query Info */}
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontWeight: 600,
                          fontSize: '0.8125rem',
                        }}
                      >
                        🕐 {result.timestamp.toLocaleString()}
                      </Typography>
                      <Chip
                        icon={<CheckCircle />}
                        label={result.response.status}
                        color="success"
                        size="small"
                        sx={{
                          fontWeight: 700,
                          boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                        }}
                      />
                    </Box>
                    
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ fontSize: '1rem', mb: 1 }}>
                      💬 Query:
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        p: 3,
                        background: (theme) => alpha(theme.palette.action.hover, 0.5),
                        borderRadius: 3,
                        fontStyle: 'italic',
                        fontSize: '1rem',
                        lineHeight: 1.7,
                        borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
                      }}
                    >
                      {result.prompt}
                    </Typography>
                  </Box>

                  {/* Metadata */}
                  <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                    <Chip
                      icon={<Timer />}
                      label={`${result.response.execution_time_ms}ms`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                    <Chip
                      label={`Intent: ${result.response.intent_classification.primary_intent}`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                    <Chip
                      label={`Confidence: ${(result.response.intent_classification.confidence * 100).toFixed(0)}%`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                    <Chip
                      label={`${result.response.data.row_count} rows`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                    <Chip
                      label={`${result.response.visualizations.length} visualizations`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                  </Box>

                  <Divider sx={{ my: 3, borderColor: alpha('#000', 0.1) }} />

                  {/* Visualization Section */}
                  {currentViz && (
                    <Box sx={{ mb: 4 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography 
                          variant="h6" 
                          sx={{
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          📈 Visualization:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                          <Chip
                            label={currentViz.chart_type.replace(/_/g, ' ').toUpperCase()}
                            sx={{
                              background: (theme) => theme.custom.gradients.primary,
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: '0.8125rem',
                              boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette.primary.main, 0.4)}`,
                            }}
                            size="small"
                          />
                          {currentViz.priority === 'high' && (
                            <Chip
                              label="⭐ Recommended"
                              color="success"
                              size="small"
                              variant="outlined"
                              sx={{
                                fontWeight: 700,
                                borderWidth: 2,
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        display="block" 
                        sx={{ 
                          mb: 3,
                          fontStyle: 'italic',
                          fontSize: '0.9375rem',
                        }}
                      >
                        💡 {currentViz.rationale}
                      </Typography>
                      
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 3,
                          background: (theme) => alpha(theme.palette.background.default, 0.4),
                          border: (theme) => `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                          borderRadius: 4,
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                        }}
                      >
                        <DynamicChart
                          data={currentViz.data_preview}
                          chartType={chartType as any}
                          xAxisColumn={currentViz.specification.data.mapping.x_axis}
                          yAxisColumn={currentViz.specification.data.mapping.y_axis}
                          title={`${result.response.intent_classification.primary_intent} - ${currentViz.chart_type.replace(/_/g, ' ')}`}
                          height={400}
                        />
                      </Paper>

                      {/* Show all visualizations as clickable chips */}
                      {result.response.visualizations.length > 1 && (
                        <Box sx={{ mt: 3 }}>
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            display="block" 
                            sx={{ 
                              mb: 1.5,
                              fontWeight: 600,
                              fontSize: '0.875rem',
                            }}
                          >
                            🎨 Available visualizations (click to switch):
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5, flexWrap: 'wrap' }}>
                            {result.response.visualizations.map((viz, vizIndex) => (
                              <Chip
                                key={vizIndex}
                                label={viz.chart_type.replace(/_/g, ' ')}
                                size="medium"
                                variant={currentVizIndex === vizIndex ? 'filled' : 'outlined'}
                                onClick={() => handleVizChange(vizIndex)}
                                clickable
                                sx={{ 
                                  textTransform: 'capitalize',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  fontSize: '0.875rem',
                                  px: 2,
                                  py: 0.5,
                                  borderWidth: 2,
                                  ...(currentVizIndex === vizIndex ? {
                                    background: (theme) => theme.custom.gradients.primary,
                                    color: '#ffffff',
                                    boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette.primary.main, 0.4)}`,
                                    borderColor: 'transparent',
                                  } : {
                                    borderColor: (theme) => alpha(theme.palette.primary.main, 0.5),
                                  }),
                                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                  '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: (theme) => currentVizIndex === vizIndex 
                                      ? `0 6px 16px ${alpha(theme.palette.primary.main, 0.5)}`
                                      : `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                                  },
                                }}
                              />
                            ))}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}

                  {/* Data Table Section */}
                  <Box>
                    <Typography 
                      variant="h6" 
                      sx={{
                        fontWeight: 700,
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      📋 Data Results ({result.response.data.row_count} rows)
                    </Typography>
                    <Paper
                      variant="outlined"
                      sx={{
                        background: (theme) => alpha(theme.palette.background.default, 0.4),
                        border: (theme) => `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                        borderRadius: 4,
                        maxHeight: '500px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      }}
                    >
                      <Box 
                        sx={{ 
                          overflowX: 'auto',
                          overflowY: 'auto',
                          flexGrow: 1,
                        }}
                      >
                        <Box
                          component="table"
                          sx={{
                            width: '100%',
                            borderCollapse: 'separate',
                            borderSpacing: 0,
                          }}
                        >
                          <Box
                            component="thead"
                            sx={{
                              position: 'sticky',
                              top: 0,
                              zIndex: 1,
                              background: (theme) => theme.custom.gradients.primary,
                            }}
                          >
                            <Box component="tr">
                              {result.response.data.columns.map((col, colIndex) => (
                                <Box
                                  component="th"
                                  key={col}
                                  sx={{
                                    padding: '16px 20px',
                                    textAlign: 'left',
                                    fontWeight: 700,
                                    fontSize: '0.875rem',
                                    color: '#ffffff',
                                    whiteSpace: 'nowrap',
                                    borderRight: colIndex < result.response.data.columns.length - 1 
                                      ? '1px solid rgba(255, 255, 255, 0.2)' 
                                      : 'none',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.08em',
                                  }}
                                >
                                  {col.replace(/_/g, ' ')}
                                </Box>
                              ))}
                            </Box>
                          </Box>
                          <Box component="tbody">
                            {result.response.data.rows.map((row, rowIndex) => (
                              <Box
                                component="tr"
                                key={rowIndex}
                                sx={{
                                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                  '&:hover': {
                                    backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                    transform: 'scale(1.002)',
                                    boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette.primary.main, 0.15)}`,
                                  },
                                  backgroundColor: (theme) => rowIndex % 2 === 0 
                                    ? alpha(theme.palette.background.paper, 0.8)
                                    : alpha(theme.palette.background.default, 0.6),
                                }}
                              >
                                {result.response.data.columns.map((col, colIndex) => (
                                  <Box
                                    component="td"
                                    key={col}
                                    sx={{
                                      padding: '14px 20px',
                                      borderBottom: (theme) => `1px solid ${alpha(theme.palette.divider, 0.8)}`,
                                      borderRight: colIndex < result.response.data.columns.length - 1 
                                        ? (theme) => `1px solid ${alpha(theme.palette.divider, 0.5)}`
                                        : 'none',
                                      whiteSpace: 'nowrap',
                                      fontSize: '0.875rem',
                                      fontWeight: 500,
                                    }}
                                  >
                                    {row[col] !== null && row[col] !== undefined 
                                      ? String(row[col]) 
                                      : <span style={{ 
                                          color: '#94a3b8', 
                                          fontStyle: 'italic',
                                          fontWeight: 400,
                                        }}>
                                          null
                                        </span>}
                                  </Box>
                                ))}
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
};
