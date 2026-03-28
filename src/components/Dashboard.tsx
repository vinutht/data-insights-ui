import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Grid,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
} from '@mui/material';
import {
  Add,
  GridView,
  ViewList,
  Refresh,
  FileUpload,
  CheckCircle,
} from '@mui/icons-material';
import { Responsive, WidthProvider } from 'react-grid-layout';
import { InsightPortlet } from '@/components/portlets/InsightPortlet';
import { UploadModal } from '@/components/upload';
import { useDashboardStore, usePreferencesStore } from '@/store';
import { useInsightTuples } from '@/hooks/useApi';
import type { InsightTuple, GridLayout } from '@/types';

// Import CSS for react-grid-layout
import 'react-grid-layout/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

export const Dashboard: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [fullscreenPortlet, setFullscreenPortlet] = useState<number | null>(null);
  const [layouts, setLayouts] = useState<Record<string, GridLayout[]>>({});
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);

  // Store hooks
  const {
    insightTuples,
    setInsightTuples,
    removeInsightTuple,
    isLoading: dashboardLoading,
    error: dashboardError,
    currentUpload,
  } = useDashboardStore();
  
  const { preferences } = usePreferencesStore();

  // API hooks
  const { 
    data: insightData, 
    isLoading: insightLoading, 
    error: insightError,
    refetch: refetchInsights
  } = useInsightTuples(selectedDataset, !!selectedDataset);

  // Effect to update insight tuples when data is loaded
  useEffect(() => {
    if (insightData?.insight_tuples) {
      setInsightTuples(insightData.insight_tuples);
    }
  }, [insightData, selectedDataset, setInsightTuples]);

  // Show success notification when upload completes
  useEffect(() => {
    if (currentUpload && insightTuples.length > 0) {
      setShowSuccessNotification(true);
    }
  }, [currentUpload, insightTuples.length]);

  // Generate grid layout for insight tuples
  const generateGridLayout = (tuples: InsightTuple[]): GridLayout[] => {
    return tuples.map((tuple, index) => {
      const chartType = tuple.visualization.chart_type;
      
      // Auto-size based on chart type
      let w = 6; // Default width (half screen on large displays)
      let h = 4; // Default height
      
      switch (chartType) {
        case 'pie':
        case 'donut':
          w = 4;
          h = 4;
          break;
        case 'line':
        case 'bar':
          w = 6;
          h = 4;
          break;
        case 'scatter':
          w = 6;
          h = 5;
          break;
        case 'histogram':
          w = 8;
          h = 4;
          break;
        default:
          w = 6;
          h = 4;
      }

      return {
        i: `portlet-${tuple.id}`,
        x: (index * w) % 12,
        y: Math.floor((index * w) / 12) * h,
        w,
        h,
        minW: 3,
        minH: 3,
        maxW: 12,
        maxH: 8,
      };
    });
  };

  // Memoized layout calculation
  const gridLayout = useMemo(() => {
    return generateGridLayout(insightTuples);
  }, [insightTuples]);

  // Breakpoints for responsive grid
  const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
  const cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

  const handleDatasetChange = (datasetId: string) => {
    setSelectedDataset(datasetId);
  };

  const handleLayoutChange = (layout: GridLayout[], layouts: Record<string, GridLayout[]>) => {
    setLayouts(layouts);
  };

  const handleRemovePortlet = (tupleId: number) => {
    removeInsightTuple(tupleId);
  };

  const handleToggleFullscreen = (tupleId: number) => {
    setFullscreenPortlet(fullscreenPortlet === tupleId ? null : tupleId);
  };

  const handleRefreshData = () => {
    if (selectedDataset) {
      refetchInsights();
    }
  };

  const handleOpenUploadModal = () => {
    setUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setUploadModalOpen(false);
  };

  const handleCloseSuccessNotification = () => {
    setShowSuccessNotification(false);
  };

  const isLoading = dashboardLoading || insightLoading;
  const hasError = dashboardError || insightError;
  const currentInsightData = insightData;

  if (isLoading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '400px' 
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      {/* Header Controls */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
            Analytics Dashboard
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={handleRefreshData}
              disabled={!selectedDataset}
            >
              Refresh
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<FileUpload />}
              onClick={handleOpenUploadModal}
            >
              Upload Data
            </Button>
          </Box>
        </Box>

        {/* Controls Bar */}
        <Paper sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Dataset</InputLabel>
                <Select
                  value={selectedDataset}
                  label="Dataset"
                  onChange={(e) => handleDatasetChange(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Sample Data (from output)</em>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  View:
                </Typography>
                <Button
                  variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                  size="small"
                  startIcon={<GridView />}
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'contained' : 'outlined'}
                  size="small"
                  startIcon={<ViewList />}
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {currentInsightData && (
                  <>
                    <Chip 
                      label={`${insightTuples.length} Insights`} 
                      color="primary" 
                      size="small" 
                    />
                    <Chip 
                      label={currentUpload ? 'Uploaded Data' : currentInsightData.metadata.source_file.split('/').pop()} 
                      variant="outlined" 
                      size="small" 
                    />
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      {/* Error Display */}
      {hasError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {String(dashboardError || insightError || 'An error occurred')}
        </Alert>
      )}

      {/* Dashboard Content */}
      {insightTuples.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No insights available
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {selectedDataset 
              ? 'No insights have been generated for this dataset yet.' 
              : currentUpload 
                ? 'Processing your uploaded data...'
                : 'Select a dataset or upload new data to get started.'
            }
          </Typography>
          <Button variant="contained" startIcon={<Add />}>
            Generate Insights
          </Button>
        </Paper>
      ) : viewMode === 'grid' ? (
        <ResponsiveGridLayout
          layouts={layouts}
          onLayoutChange={handleLayoutChange}
          breakpoints={breakpoints}
          cols={cols}
          rowHeight={preferences.gridSettings.rowHeight}
          margin={preferences.gridSettings.margin}
          containerPadding={[0, 0]}
          compactType={preferences.gridSettings.compactType}
          preventCollision={false}
          isDraggable={true}
          isResizable={true}
          useCSSTransforms={true}
        >
          {insightTuples.map((tuple) => (
            <div key={`portlet-${tuple.id}`}>
              <InsightPortlet
                insight={tuple}
                uploadId={currentUpload?.upload_id || selectedDataset || 'mock-upload-id'}
                onRemove={() => handleRemovePortlet(tuple.id)}
                onToggleFullscreen={() => handleToggleFullscreen(tuple.id)}
                isFullscreen={fullscreenPortlet === tuple.id}
              />
            </div>
          ))}
        </ResponsiveGridLayout>
      ) : (
        <Grid container spacing={3}>
          {insightTuples.map((tuple) => (
            <Grid item xs={12} key={tuple.id}>
              <InsightPortlet
                insight={tuple}
                uploadId={currentUpload?.upload_id || selectedDataset || 'mock-upload-id'}
                width={800}
                height={400}
                onRemove={() => handleRemovePortlet(tuple.id)}
                onToggleFullscreen={() => handleToggleFullscreen(tuple.id)}
                isFullscreen={fullscreenPortlet === tuple.id}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Fullscreen Dialog */}
      <Dialog
        open={!!fullscreenPortlet}
        onClose={() => setFullscreenPortlet(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { height: '90vh' }
        }}
      >
        {fullscreenPortlet && (
          <>
            <DialogTitle>
              {insightTuples.find(t => t.id === fullscreenPortlet)?.question}
            </DialogTitle>
            <DialogContent sx={{ p: 2 }}>
              <InsightPortlet
                insight={insightTuples.find(t => t.id === fullscreenPortlet)!}
                uploadId={currentUpload?.upload_id || selectedDataset || 'mock-upload-id'}
                width={1000}
                height={600}
                isFullscreen={true}
                onToggleFullscreen={() => setFullscreenPortlet(null)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setFullscreenPortlet(null)}>
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Upload Modal */}
      <UploadModal
        open={uploadModalOpen}
        onClose={handleCloseUploadModal}
      />

      {/* Success Notification */}
      <Snackbar
        open={showSuccessNotification}
        autoHideDuration={6000}
        onClose={handleCloseSuccessNotification}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSuccessNotification} 
          severity="success" 
          sx={{ width: '100%', display: 'flex', alignItems: 'center' }}
          icon={<CheckCircle />}
        >
          Successfully uploaded and generated {insightTuples.length} insights!
        </Alert>
      </Snackbar>
    </Box>
  );
};
