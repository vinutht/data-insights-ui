import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  IconButton,
  Typography,
  Box,
  Chip,
  Alert,
  CircularProgress,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  MoreVert,
  Refresh,
  Delete,
  Settings,
  Fullscreen,
  FullscreenExit,
} from '@mui/icons-material';
import { DynamicChart } from '@/components/charts/DynamicChart';
import { useExecuteTuple } from '@/hooks/useApi';
import type { InsightTuple, PortletProps, ExecuteTupleResponse } from '@/types';

interface InsightPortletProps extends PortletProps {
  uploadId: string; // Required for execute tuple API
  width?: number;
  height?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const InsightPortlet: React.FC<InsightPortletProps> = ({
  insight,
  uploadId,
  width = 400,
  height = 300,
  isFullscreen = false,
  onRemove,
  onRefresh,
  onConfigure,
  onToggleFullscreen,
}) => {
  const [executionData, setExecutionData] = useState<ExecuteTupleResponse | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const executeTupleMutation = useExecuteTuple();

  // Auto-execute when portlet is assigned a tuple
  useEffect(() => {
    if (insight && uploadId) {
      executeInsightTuple();
    }
  }, [insight.id, uploadId]);

  const executeInsightTuple = async () => {
    if (!uploadId || !insight) return;

    try {
      console.log(`[Portlet] Executing tuple ${insight.id} for upload ${uploadId}`);
      const result = await executeTupleMutation.mutateAsync({
        uploadId,
        insightId: insight.id,
      });
      
      setExecutionData(result);
      console.log(`[Portlet] Tuple execution completed:`, result);
    } catch (error) {
      console.error(`[Portlet] Tuple execution failed:`, error);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRefresh = () => {
    executeInsightTuple();
    if (onRefresh) onRefresh();
    handleMenuClose();
  };

  const handleDelete = () => {
    if (onRemove) onRemove();
    handleMenuClose();
  };

  const handleConfigure = () => {
    if (onConfigure) onConfigure();
    handleMenuClose();
  };

  const handleToggleFullscreen = () => {
    if (onToggleFullscreen) onToggleFullscreen();
    handleMenuClose();
  };

  const renderVisualization = () => {
    if (!executionData?.visualization_data) return null;

    const { chart_type, chart_config, chart_data } = executionData.visualization_data;
    
    return (
      <DynamicChart
        data={chart_data}
        chartType={chart_type}
        xAxisColumn={chart_config.x_axis}
        yAxisColumn={chart_config.y_axis}
        title={chart_config.title}
        height={isFullscreen ? height - 120 : height - 160}
      />
    );
  };

  const isLoading = executeTupleMutation.isPending;
  const isError = executeTupleMutation.isError;
  const error = executeTupleMutation.error;

  return (
    <Card
      sx={{
        width: isFullscreen ? '100%' : width,
        height: isFullscreen ? '100%' : height,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          elevation: 4,
        },
      }}
    >
      <CardHeader
        title={
          <Typography variant="h6" noWrap sx={{ fontSize: isFullscreen ? '1.25rem' : '1rem' }}>
            {insight.question}
          </Typography>
        }
        subheader={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
            <Chip 
              label={executionData?.visualization_data?.chart_type?.toUpperCase() || insight.visualization.chart_type.toUpperCase()} 
              size="small" 
              variant="outlined"
              color="primary"
            />
            <Chip 
              label={`ID: ${insight.id}`} 
              size="small" 
              variant="outlined"
            />
            {executionData && (
              <Chip 
                label={`Execution: ${executionData.execution_id.slice(0, 8)}...`} 
                size="small" 
                variant="outlined"
                color="success"
              />
            )}
          </Box>
        }
        action={
          <Box>
            <Tooltip title="Refresh">
              <IconButton 
                onClick={handleRefresh} 
                disabled={isLoading}
                size="small"
              >
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="More options">
              <IconButton onClick={handleMenuClick} size="small">
                <MoreVert />
              </IconButton>
            </Tooltip>
          </Box>
        }
        sx={{ pb: 1 }}
      />

      <CardContent sx={{ flex: 1, pt: 0, pb: 0, overflow: 'hidden' }}>
        {isLoading && (
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              height: '100%',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              Executing insight tuple...
            </Typography>
          </Box>
        )}

        {isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error?.message || 'Failed to execute insight tuple'}
          </Alert>
        )}

        {!isLoading && !isError && executionData && (
          <Box sx={{ height: '100%' }}>
            {renderVisualization()}
          </Box>
        )}
      </CardContent>

      {executionData?.processed_summary && !isLoading && (
        <CardActions sx={{ justifyContent: 'center', pt: 0, pb: 1 }}>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            sx={{ 
              textAlign: 'center',
              fontStyle: 'italic',
              px: 2,
              fontSize: isFullscreen ? '0.95rem' : '0.8rem'
            }}
          >
            {executionData.processed_summary}
          </Typography>
        </CardActions>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: { minWidth: 150 }
        }}
      >
        <MenuItem onClick={handleRefresh}>
          <Refresh sx={{ mr: 1 }} fontSize="small" />
          Refresh
        </MenuItem>
        
        {onToggleFullscreen && (
          <MenuItem onClick={handleToggleFullscreen}>
            {isFullscreen ? <FullscreenExit sx={{ mr: 1 }} fontSize="small" /> : <Fullscreen sx={{ mr: 1 }} fontSize="small" />}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </MenuItem>
        )}
        
        {onConfigure && (
          <MenuItem onClick={handleConfigure}>
            <Settings sx={{ mr: 1 }} fontSize="small" />
            Configure
          </MenuItem>
        )}
        
        {onRemove && (
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <Delete sx={{ mr: 1 }} fontSize="small" />
            Remove
          </MenuItem>
        )}
      </Menu>
    </Card>
  );
};
