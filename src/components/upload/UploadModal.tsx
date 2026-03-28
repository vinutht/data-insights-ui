import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Typography,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { FileDropZone } from './FileDropZone';
import { UploadProgress } from './UploadProgress';
import { UploadSuccess } from './UploadSuccess';
import { UploadError } from './UploadError';
import { useCSVUpload } from '@/hooks/useApi';
import { useDashboardStore } from '@/store';
import type { UploadState } from '@/types';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>({
    phase: 'idle',
    progress: 0,
    message: '',
  });

  const { uploadFile, isUploading, uploadProgress, error, data, reset } = useCSVUpload();
  const { setUploadedData, setIsUploading: setStoreUploading } = useDashboardStore();

  // Update upload state based on hook state
  useEffect(() => {
    if (isUploading) {
      if (uploadProgress < 100) {
        setUploadState({
          phase: 'uploading',
          progress: uploadProgress,
          message: 'Uploading file to server...',
        });
      } else {
        setUploadState({
          phase: 'processing',
          progress: 100,
          message: 'Analyzing data and generating insights...',
        });
      }
      setStoreUploading(true);
    } else if (data) {
      setUploadState({
        phase: 'success',
        progress: 100,
        message: 'Upload completed successfully!',
        uploadId: data.upload_id,
        insights: data.insights,
      });
      setStoreUploading(false);
    } else if (error) {
      setUploadState({
        phase: 'error',
        progress: 0,
        message: 'Upload failed',
        error: error.message,
      });
      setStoreUploading(false);
    } else {
      setUploadState({
        phase: 'idle',
        progress: 0,
        message: '',
      });
      setStoreUploading(false);
    }
  }, [isUploading, uploadProgress, data, error, setStoreUploading]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) return;
    uploadFile(selectedFile);
  };

  const handleViewInsights = () => {
    if (data) {
      setUploadedData(data);
      onClose();
      handleReset();
    }
  };

  const handleRetry = () => {
    if (selectedFile) {
      reset();
      handleUpload();
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadState({
      phase: 'idle',
      progress: 0,
      message: '',
    });
    reset();
  };

  const handleClose = () => {
    if (!isUploading) {
      onClose();
      // Reset after a delay to allow dialog animation
      setTimeout(handleReset, 200);
    }
  };

  const getActiveStep = (): number => {
    switch (uploadState.phase) {
      case 'idle':
        return 0;
      case 'uploading':
      case 'processing':
        return 1;
      case 'success':
      case 'error':
        return 2;
      default:
        return 0;
    }
  };

  const getStepLabel = (step: number): string => {
    switch (step) {
      case 0:
        return 'Select File';
      case 1:
        return 'Upload & Process';
      case 2:
        return 'Complete';
      default:
        return '';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '60vh' }
      }}
      disableEscapeKeyDown={isUploading}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Upload CSV Data</Typography>
          <IconButton
            onClick={handleClose}
            disabled={isUploading}
            size="small"
          >
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pb: 1 }}>
        {/* Progress Stepper */}
        <Stepper activeStep={getActiveStep()} sx={{ mb: 3 }}>
          {[0, 1, 2].map((step) => (
            <Step key={step}>
              <StepLabel>{getStepLabel(step)}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Content based on upload state */}
        {uploadState.phase === 'idle' && (
          <FileDropZone
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            error={uploadState.error || undefined}
          />
        )}

        {(uploadState.phase === 'uploading' || uploadState.phase === 'processing') && (
          <UploadProgress
            phase={uploadState.phase}
            progress={uploadState.progress}
            fileName={selectedFile?.name || ''}
            message={uploadState.message}
          />
        )}

        {uploadState.phase === 'success' && data && (
          <UploadSuccess
            uploadResponse={data}
            onViewInsights={handleViewInsights}
          />
        )}

        {uploadState.phase === 'error' && error && (
          <UploadError
            error={error}
            fileName={selectedFile?.name || ''}
            onRetry={handleRetry}
            onReset={handleReset}
          />
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        {uploadState.phase === 'idle' && (
          <>
            <Button onClick={handleClose} disabled={isUploading}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
            >
              Upload & Generate Insights
            </Button>
          </>
        )}

        {uploadState.phase === 'success' && (
          <>
            <Button onClick={handleReset}>
              Upload Another File
            </Button>
            <Button variant="contained" onClick={handleViewInsights}>
              View Dashboard
            </Button>
          </>
        )}

        {(uploadState.phase === 'uploading' || uploadState.phase === 'processing') && (
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
              Please wait while we process your file...
            </Typography>
          </Box>
        )}

        {uploadState.phase === 'error' && (
          <>
            <Button onClick={handleReset}>
              Choose Different File
            </Button>
            <Button variant="contained" onClick={handleRetry}>
              Try Again
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};
