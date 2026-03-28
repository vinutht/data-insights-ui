import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Typography,
  Paper,
  Alert,
} from '@mui/material';
import { FileUpload, WarningAmber } from '@mui/icons-material';

interface FileDropZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  error?: string;
  maxSize?: number; // in bytes
}

export const FileDropZone: React.FC<FileDropZoneProps> = ({
  onFileSelect,
  selectedFile,
  error,
  maxSize = 50 * 1024 * 1024, // 50MB default
}) => {
  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      return; // Error will be handled by react-dropzone
    }
    
    if (acceptedFiles.length > 0 && acceptedFiles[0]) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
    fileRejections,
  } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    maxSize,
  });

  const rootProps = getRootProps();

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getEstimatedRows = (file: File): number => {
    // Rough estimation: assume average 100 bytes per row
    return Math.floor(file.size / 100);
  };

  return (
    <Box>
      <Paper
        sx={{
          border: `2px dashed ${
            isDragReject ? '#f44336' : 
            isDragActive ? '#1976d2' : 
            selectedFile ? '#4caf50' : '#bdbdbd'
          }`,
          borderRadius: 2,
          padding: 4,
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: 
            isDragReject ? '#ffebee' :
            isDragActive ? '#e3f2fd' :
            selectedFile ? '#e8f5e8' : '#fafafa',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: isDragReject ? '#f44336' : '#1976d2',
            backgroundColor: isDragReject ? '#ffebee' : '#e3f2fd',
          },
        }}
        ref={rootProps.ref}
        onClick={rootProps.onClick}
        onKeyDown={rootProps.onKeyDown}
        tabIndex={rootProps.tabIndex}
        role={rootProps.role}
        onDrop={rootProps.onDrop}
        onDragOver={rootProps.onDragOver}
        onDragEnter={rootProps.onDragEnter}
        onDragLeave={rootProps.onDragLeave}
      >
        <input {...getInputProps()} />
        
        <Box sx={{ mb: 2 }}>
          {isDragReject ? (
            <WarningAmber sx={{ fontSize: 64, color: '#f44336' }} />
          ) : (
            <FileUpload sx={{ fontSize: 64, color: selectedFile ? '#4caf50' : '#bdbdbd' }} />
          )}
        </Box>

        {selectedFile ? (
          <Box>
            <Typography variant="h6" color="success.main" gutterBottom>
              File Selected
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {selectedFile.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Size: {formatFileSize(selectedFile.size)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Estimated rows: ~{getEstimatedRows(selectedFile).toLocaleString()}
            </Typography>
          </Box>
        ) : isDragActive ? (
          <Typography variant="h6" color="primary">
            Drop the CSV file here...
          </Typography>
        ) : (
          <Box>
            <Typography variant="h6" gutterBottom>
              Drag and drop a CSV file here
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to browse files
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Maximum file size: {formatFileSize(maxSize)}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Error Messages */}
      {(error || fileRejections.length > 0) && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || fileRejections[0]?.errors[0]?.message || 'File upload error'}
        </Alert>
      )}

      {/* File type info */}
      {!selectedFile && !error && fileRejections.length === 0 && (
        <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Supported format:</strong> CSV files (.csv)<br />
            <strong>What happens next:</strong> Your file will be analyzed and 6 interactive insights will be automatically generated
          </Typography>
        </Box>
      )}
    </Box>
  );
};
