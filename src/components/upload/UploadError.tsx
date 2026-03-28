import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { Error, Refresh, ExpandMore, BugReport } from '@mui/icons-material';

interface UploadErrorProps {
  error: Error | string;
  fileName?: string;
  onRetry: () => void;
  onReset: () => void;
}

export const UploadError: React.FC<UploadErrorProps> = ({
  error,
  fileName,
  onRetry,
  onReset,
}) => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  const isNetworkError = errorMessage.toLowerCase().includes('network') || 
                        errorMessage.toLowerCase().includes('timeout') ||
                        errorMessage.toLowerCase().includes('connection');
  const isFileError = errorMessage.toLowerCase().includes('file') ||
                     errorMessage.toLowerCase().includes('csv') ||
                     errorMessage.toLowerCase().includes('format');

  const getSuggestions = (): string[] => {
    if (isNetworkError) {
      return [
        'Check your internet connection',
        'The server might be temporarily unavailable',
        'Try uploading a smaller file',
        'Wait a moment and try again',
      ];
    }
    
    if (isFileError) {
      return [
        'Ensure the file is a valid CSV format',
        'Check that the file is not corrupted',
        'Verify the file size is under 50MB',
        'Make sure the CSV has proper headers',
      ];
    }

    return [
      'Try uploading the file again',
      'Check if the file format is supported',
      'Ensure you have a stable internet connection',
      'Contact support if the problem persists',
    ];
  };

  const getErrorType = (): string => {
    if (isNetworkError) return 'Network Error';
    if (isFileError) return 'File Error';
    return 'Upload Error';
  };

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Error sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
          <Typography variant="h5" color="error.main" gutterBottom>
            Upload Failed
          </Typography>
          {fileName && (
            <Typography variant="body2" color="text.secondary">
              Failed to upload: {fileName}
            </Typography>
          )}
        </Box>

        <Alert severity="error" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            {getErrorType()}
          </Typography>
          <Typography variant="body2">
            {errorMessage}
          </Typography>
        </Alert>

        {/* Suggestions */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Suggested Solutions
          </Typography>
          <Box component="ul" sx={{ pl: 2, m: 0 }}>
            {getSuggestions().map((suggestion, index) => (
              <Typography component="li" variant="body2" key={index} sx={{ mb: 0.5 }}>
                {suggestion}
              </Typography>
            ))}
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={onRetry}
            color="primary"
          >
            Try Again
          </Button>
          <Button
            variant="outlined"
            onClick={onReset}
          >
            Choose Different File
          </Button>
        </Box>

        {/* Technical Details (Collapsible) */}
        <Accordion sx={{ mt: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <BugReport sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                Technical Details
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="caption" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                {typeof error === 'object' ? JSON.stringify(error, null, 2) : error}
              </Typography>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Common Issues */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" color="info.main" gutterBottom>
            Common Issues & Solutions
          </Typography>
          <Typography variant="caption" color="text.secondary">
            <strong>File too large:</strong> Maximum file size is 50MB<br />
            <strong>Invalid format:</strong> Only CSV files are supported<br />
            <strong>Server timeout:</strong> Large files may take up to 2 minutes to process<br />
            <strong>Network issues:</strong> Check your internet connection and try again
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};
