import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Alert,
  CircularProgress,
  LinearProgress,
  IconButton,
  Stack,
  InputAdornment,
} from '@mui/material';
import {
  Close as CloseIcon,
  CloudUpload,
  Link as LinkIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useRegisterAPIFromURL, useRegisterAPIFromFile } from '@/hooks/useAPICatalog';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`register-tabpanel-${index}`}
      aria-labelledby={`register-tab-${index}`}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

interface RegisterAPIModalProps {
  open: boolean;
  onClose: () => void;
}

export const RegisterAPIModal: React.FC<RegisterAPIModalProps> = ({
  open,
  onClose,
}) => {
  const [tabValue, setTabValue] = useState(0);
  
  // URL registration state
  const [specUrl, setSpecUrl] = useState('');
  const [urlTags, setUrlTags] = useState<string[]>([]);
  const [newUrlTag, setNewUrlTag] = useState('');
  
  // File registration state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileTags, setFileTags] = useState<string[]>([]);
  const [newFileTag, setNewFileTag] = useState('');
  
  // Registration hooks
  const registerFromURL = useRegisterAPIFromURL();
  const registerFromFile = useRegisterAPIFromFile();

  // Reset form state
  const resetForm = () => {
    setSpecUrl('');
    setUrlTags([]);
    setNewUrlTag('');
    setSelectedFile(null);
    setFileTags([]);
    setNewFileTag('');
    setTabValue(0);
  };

  // Handle close
  const handleClose = () => {
    if (!registerFromURL.isPending && !registerFromFile.isPending) {
      resetForm();
      onClose();
    }
  };

  // Handle successful registration
  const handleRegistrationSuccess = () => {
    resetForm();
    onClose();
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // URL registration handlers
  const handleAddUrlTag = () => {
    if (newUrlTag.trim() && !urlTags.includes(newUrlTag.trim())) {
      setUrlTags([...urlTags, newUrlTag.trim()]);
      setNewUrlTag('');
    }
  };

  const handleRemoveUrlTag = (tagToRemove: string) => {
    setUrlTags(urlTags.filter(tag => tag !== tagToRemove));
  };

  const handleRegisterFromURL = async () => {
    if (!specUrl.trim()) return;

    try {
      const result = await registerFromURL.mutateAsync({
        spec_url: specUrl,
        tags: urlTags,
      });

      if (result.success) {
        handleRegistrationSuccess();
      }
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  // File registration handlers
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/yaml': ['.yaml', '.yml'],
      'application/json': ['.json'],
      'text/yaml': ['.yaml', '.yml'],
      'text/plain': ['.yaml', '.yml'],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleAddFileTag = () => {
    if (newFileTag.trim() && !fileTags.includes(newFileTag.trim())) {
      setFileTags([...fileTags, newFileTag.trim()]);
      setNewFileTag('');
    }
  };

  const handleRemoveFileTag = (tagToRemove: string) => {
    setFileTags(fileTags.filter(tag => tag !== tagToRemove));
  };

  const handleRegisterFromFile = async () => {
    if (!selectedFile) return;

    try {
      const result = await registerFromFile.mutateAsync({
        file: selectedFile,
        tags: fileTags,
      });

      if (result.success) {
        handleRegistrationSuccess();
      }
    } catch (error) {
      console.error('File registration failed:', error);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  // Common tag input component
  const TagInput: React.FC<{
    tags: string[];
    newTag: string;
    onNewTagChange: (value: string) => void;
    onAddTag: () => void;
    onRemoveTag: (tag: string) => void;
    placeholder: string;
  }> = ({ tags, newTag, onNewTagChange, onAddTag, onRemoveTag, placeholder }) => (
    <Box>
      <TextField
        fullWidth
        size="small"
        label="Add Tags"
        placeholder={placeholder}
        value={newTag}
        onChange={(e) => onNewTagChange(e.target.value)}
        onKeyPress={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onAddTag();
          }
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton size="small" onClick={onAddTag} disabled={!newTag.trim()}>
                <AddIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />
      
      {tags.length > 0 && (
        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {tags.map((tag) => (
            <Chip
              key={tag}
              size="small"
              label={tag}
              onDelete={() => onRemoveTag(tag)}
              deleteIcon={<DeleteIcon />}
              variant="outlined"
            />
          ))}
        </Stack>
      )}
    </Box>
  );

  // Render URL registration tab
  const renderURLTab = () => (
    <Box>
      <Typography variant="body1" gutterBottom>
        Register an API by providing the URL to its OpenAPI specification.
      </Typography>
      
      <TextField
        fullWidth
        label="OpenAPI Specification URL"
        placeholder="https://api.example.com/openapi.json"
        value={specUrl}
        onChange={(e) => setSpecUrl(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LinkIcon />
            </InputAdornment>
          ),
        }}
        helperText="Enter a valid URL to an OpenAPI 3.0+ specification file (JSON or YAML)"
      />

      <TagInput
        tags={urlTags}
        newTag={newUrlTag}
        onNewTagChange={setNewUrlTag}
        onAddTag={handleAddUrlTag}
        onRemoveTag={handleRemoveUrlTag}
        placeholder="e.g., authentication, payments, v1"
      />

      {registerFromURL.error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {registerFromURL.error instanceof Error 
            ? registerFromURL.error.message 
            : 'Registration failed. Please check the URL and try again.'
          }
        </Alert>
      )}

      {registerFromURL.isSuccess && (
        <Alert severity="success" sx={{ mt: 2 }}>
          API registered successfully!
        </Alert>
      )}
    </Box>
  );

  // Render file upload tab
  const renderFileTab = () => (
    <Box>
      <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
        Upload an OpenAPI specification file from your computer.
      </Typography>

      {!selectedFile ? (
        <Box
          {...getRootProps()}
          sx={{
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'grey.300',
            backgroundColor: isDragActive ? 'action.hover' : 'transparent',
            borderRadius: 1,
            transition: 'all 0.2s ease-in-out',
            mb: 3,
          }}
        >
          <input {...getInputProps()} />
          <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          {isDragActive ? (
            <Typography variant="h6" color="primary">
              Drop the file here
            </Typography>
          ) : (
            <>
              <Typography variant="h6" gutterBottom>
                Drag & drop your OpenAPI file here
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                or click to browse files
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Supports .json, .yaml, and .yml files
              </Typography>
            </>
          )}
        </Box>
      ) : (
        <Paper sx={{ p: 2, mb: 3, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CloudUpload color="primary" />
              <Box>
                <Typography variant="body1">{selectedFile.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </Typography>
              </Box>
            </Box>
            <IconButton onClick={handleRemoveFile} color="error">
              <DeleteIcon />
            </IconButton>
          </Box>
        </Paper>
      )}

      <TagInput
        tags={fileTags}
        newTag={newFileTag}
        onNewTagChange={setNewFileTag}
        onAddTag={handleAddFileTag}
        onRemoveTag={handleRemoveFileTag}
        placeholder="e.g., authentication, payments, v1"
      />

      {registerFromFile.error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {registerFromFile.error instanceof Error 
            ? registerFromFile.error.message 
            : 'File upload failed. Please check the file and try again.'
          }
        </Alert>
      )}

      {registerFromFile.isSuccess && (
        <Alert severity="success" sx={{ mt: 2 }}>
          API registered successfully!
        </Alert>
      )}
    </Box>
  );

  const isRegistering = registerFromURL.isPending || registerFromFile.isPending;
  const canRegisterURL = specUrl.trim() && !isRegistering;
  const canRegisterFile = selectedFile && !isRegistering;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { height: '80vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CloudUpload />
            <Typography variant="h6">Register New API</Typography>
          </Box>
          <IconButton onClick={handleClose} disabled={isRegistering}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      {isRegistering && (
        <LinearProgress />
      )}

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth">
            <Tab 
              label="From URL" 
              icon={<LinkIcon />} 
              iconPosition="start"
              disabled={isRegistering}
            />
            <Tab 
              label="Upload File" 
              icon={<CloudUpload />} 
              iconPosition="start"
              disabled={isRegistering}
            />
          </Tabs>
        </Box>

        <Box sx={{ px: 3 }}>
          <TabPanel value={tabValue} index={0}>
            {renderURLTab()}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {renderFileTab()}
          </TabPanel>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose} disabled={isRegistering}>
          Cancel
        </Button>
        
        {tabValue === 0 ? (
          <Button
            variant="contained"
            onClick={handleRegisterFromURL}
            disabled={!canRegisterURL}
            startIcon={isRegistering ? <CircularProgress size={16} /> : <LinkIcon />}
          >
            {isRegistering ? 'Registering...' : 'Register from URL'}
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleRegisterFromFile}
            disabled={!canRegisterFile}
            startIcon={isRegistering ? <CircularProgress size={16} /> : <CloudUpload />}
          >
            {isRegistering ? 'Uploading...' : 'Upload & Register'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
