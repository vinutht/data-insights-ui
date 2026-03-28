import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import { CloudUpload, Psychology } from '@mui/icons-material';

interface UploadProgressProps {
  phase: 'uploading' | 'processing';
  progress: number;
  fileName: string;
  message?: string;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({
  phase,
  progress,
  fileName,
  message,
}) => {
  const isUploading = phase === 'uploading';
  const isProcessing = phase === 'processing';

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {isUploading ? (
            <CloudUpload sx={{ mr: 2, color: 'primary.main' }} />
          ) : (
            <Psychology sx={{ mr: 2, color: 'secondary.main' }} />
          )}
          <Typography variant="h6">
            {isUploading ? 'Uploading File' : 'Generating Insights'}
          </Typography>
        </Box>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          {fileName}
        </Typography>

        {isUploading ? (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={progress} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography variant="body2" color="text.secondary">
                  {Math.round(progress)}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" color="text.secondary">
              Uploading file to server...
            </Typography>
          </Box>
        ) : (
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              {message || 'Analyzing data and generating insights...'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              This may take 30-60 seconds for large files
            </Typography>
          </Box>
        )}

        {/* Status Steps */}
        <Box sx={{ mt: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <Box 
                sx={{ 
                  width: 24, 
                  height: 24, 
                  borderRadius: '50%', 
                  bgcolor: progress >= 100 ? 'success.main' : 'primary.main',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 1,
                }}
              >
                {progress >= 100 ? '✓' : '1'}
              </Box>
              <Typography variant="caption" color={progress >= 100 ? 'success.main' : 'primary.main'}>
                Upload
              </Typography>
            </Box>

            <Box sx={{ height: 1, flex: 1, bgcolor: progress >= 100 ? 'success.main' : 'grey.300' }} />

            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <Box 
                sx={{ 
                  width: 24, 
                  height: 24, 
                  borderRadius: '50%', 
                  bgcolor: isProcessing ? 'secondary.main' : 'grey.300',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 1,
                }}
              >
                2
              </Box>
              <Typography variant="caption" color={isProcessing ? 'secondary.main' : 'text.secondary'}>
                Analysis
              </Typography>
            </Box>

            <Box sx={{ height: 1, flex: 1, bgcolor: 'grey.300' }} />

            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <Box 
                sx={{ 
                  width: 24, 
                  height: 24, 
                  borderRadius: '50%', 
                  bgcolor: 'grey.300',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 1,
                }}
              >
                3
              </Box>
              <Typography variant="caption" color="text.secondary">
                Complete
              </Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
