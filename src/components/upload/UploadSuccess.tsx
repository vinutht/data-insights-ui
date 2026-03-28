import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
} from '@mui/material';
import { CheckCircle, InsertChart, TableView, Schedule } from '@mui/icons-material';
import type { UploadResponse } from '@/types';

interface UploadSuccessProps {
  uploadResponse: UploadResponse;
  onViewInsights: () => void;
}

export const UploadSuccess: React.FC<UploadSuccessProps> = ({
  uploadResponse,
  onViewInsights,
}) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatProcessingTime = (seconds: number): string => {
    if (seconds < 1) return '< 1 second';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <CheckCircle sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" color="success.main" gutterBottom>
            Upload Successful!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {uploadResponse.message}
          </Typography>
        </Box>

        {/* Statistics Grid */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <InsertChart sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6" color="primary.main">
                {uploadResponse.insights.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Insights Generated
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <TableView sx={{ fontSize: 32, color: 'secondary.main', mb: 1 }} />
              <Typography variant="h6" color="secondary.main">
                {uploadResponse.metadata.row_count.toLocaleString()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Rows Processed
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <Typography variant="h6" sx={{ color: 'text.primary', mb: 1 }}>
                {formatFileSize(uploadResponse.metadata.file_size_bytes)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                File Size
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <Schedule sx={{ fontSize: 32, color: 'info.main', mb: 1 }} />
              <Typography variant="h6" color="info.main">
                {formatProcessingTime(uploadResponse.metadata.processing_time_seconds)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Processing Time
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Insights Preview */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Generated Insights
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {uploadResponse.insights.map((insight, index) => (
              <Chip
                key={insight.id}
                label={`${index + 1}. ${insight.visualization.chart_type.toUpperCase()}`}
                variant="outlined"
                size="small"
                sx={{ textTransform: 'capitalize' }}
              />
            ))}
          </Box>
        </Box>

        {/* Action Button */}
        <Box sx={{ textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={onViewInsights}
            sx={{ minWidth: 200 }}
          >
            View Dashboard
          </Button>
        </Box>

        {/* Upload Details */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Upload ID:</strong> {uploadResponse.upload_id}<br />
            <strong>Table Name:</strong> {uploadResponse.table_name}<br />
            <strong>Timestamp:</strong> {new Date(uploadResponse.timestamp).toLocaleString()}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};
