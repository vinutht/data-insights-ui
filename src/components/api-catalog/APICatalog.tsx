import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  Pagination,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Tooltip,
  Divider,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
  GridView,
  ViewList,
  Api as ApiIcon,
  DataObject,
  Visibility,
  Delete,
  Edit,
  MoreVert,
} from '@mui/icons-material';
import { useAPICatalogStore } from '@/store/apiCatalogStore';
import { useAPIs, useAPISearch, useCatalogStatistics, useRefreshCatalog, useDeleteAPI } from '@/hooks/useAPICatalog';
import { APIDetailsModal } from './APIDetailsModal';
import { RegisterAPIModal } from './RegisterAPIModal';
import type { API, APIStatus } from '@/types/apiCatalog';

const APICatalog: React.FC = () => {
  const {
    apis,
    searchQuery,
    filters,
    pagination,
    statistics,
    viewMode,
    isLoading,
    error,
    setSearchQuery,
    setFilters,
    setPage,
    setPageSize,
    setViewMode,
    clearError,
  } = useAPICatalogStore();

  // Local state for UI
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedAPI, setSelectedAPI] = useState<API | null>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [statusFilter, setStatusFilter] = useState<APIStatus | ''>(filters.status || '');
  
  // Delete confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [apiToDelete, setApiToDelete] = useState<API | null>(null);

  // Hooks for data fetching
  const offset = (pagination.page - 1) * pagination.pageSize;
  
  // Use search if there's a query or filters, otherwise use regular API list
  const hasSearchCriteria = Boolean(searchQuery || filters.status || (filters.tags && filters.tags.length > 0));
  
  const { 
    data: apiListData, 
    isLoading: isLoadingAPIs, 
    error: apiError 
  } = useAPIs(
    filters,
    offset,
    pagination.pageSize,
    !hasSearchCriteria // Restore original logic
  );

  const { 
    data: searchData, 
    isLoading: isSearching, 
    error: searchError 
  } = useAPISearch(
    {
      query: searchQuery,
      ...filters,
      offset,
      limit: pagination.pageSize,
    },
    hasSearchCriteria // Restore original logic
  );

  const { data: stats } = useCatalogStatistics();
  const refreshCatalog = useRefreshCatalog();
  
  // Delete mutation
  const deleteAPI = useDeleteAPI();

  // Update search input when store changes
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Handle search input changes (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, setSearchQuery]);

  // Handle status filter changes
  const handleStatusFilterChange = (value: APIStatus | '') => {
    setStatusFilter(value);
    const newFilters = { ...filters };
    if (value) {
      newFilters.status = value;
    } else {
      delete newFilters.status;
    }
    setFilters(newFilters);
  };

  // Handle view mode toggle
  const handleViewModeChange = (_: React.MouseEvent<HTMLElement>, newViewMode: 'grid' | 'list' | null) => {
    if (newViewMode) {
      setViewMode(newViewMode);
    }
  };

  // Handle pagination
  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
  };

  // Handle API actions
  const handleViewDetails = (api: API) => {
    setSelectedAPI(api);
    setIsDetailsModalOpen(true);
  };

  const handleRefresh = () => {
    refreshCatalog();
    clearError();
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setFilters({
      tags: [],
      httpMethods: [],
    });
    setSearchQuery('');
  };

  // Delete handlers
  const handleDeleteClick = (api: API, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent card click
    setApiToDelete(api);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (apiToDelete) {
      deleteAPI.mutate(apiToDelete.id);
      setDeleteConfirmOpen(false);
      setApiToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setApiToDelete(null);
  };

  // Get current loading state and error
  const currentLoading = isLoadingAPIs || isSearching;
  const currentError = apiError || searchError || error;

  // Render statistics header
  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="primary.main" fontWeight="bold">
                {statistics.total_apis}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total APIs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="secondary.main" fontWeight="bold">
                {statistics.total_endpoints}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Endpoints
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {statistics.total_schemas}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Schemas
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {statistics.active_apis || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active APIs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  // Render toolbar
  const renderToolbar = () => (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
        {/* Search */}
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Search APIs by name, description, or endpoint..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: { md: 300 } }}
        />

        {/* Status Filter */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => handleStatusFilterChange(e.target.value as APIStatus | '')}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="deprecated">Deprecated</MenuItem>
            <MenuItem value="beta">Beta</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
          </Select>
        </FormControl>

        {/* View Toggle */}
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
        >
          <ToggleButton value="grid" aria-label="grid view">
            <GridView />
          </ToggleButton>
          <ToggleButton value="list" aria-label="list view">
            <ViewList />
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Actions */}
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register API
          </Button>
          
          <Tooltip title="Refresh">
            <IconButton onClick={handleRefresh}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          {(searchQuery || statusFilter) && (
            <Button
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={handleClearFilters}
            >
              Clear Filters
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );

  // Render API card
  const renderAPICard = (api: API) => (
    <Grid item xs={12} sm={6} md={4} key={api.id}>
      <Card 
        sx={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 4,
          },
        }}
        onClick={() => handleViewDetails(api)}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Chip
              size="small"
              label={api.status}
              color={
                api.status === 'active' ? 'success' :
                api.status === 'deprecated' ? 'warning' :
                api.status === 'beta' ? 'info' : 'default'
              }
            />
            <IconButton size="small" onClick={(e) => e.stopPropagation()}>
              <MoreVert />
            </IconButton>
          </Box>

          <Typography variant="h6" component="h3" gutterBottom>
            {api.title} <Typography component="span" variant="body2" color="text.secondary">v{api.version}</Typography>
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {api.description || 'No description available'}
          </Typography>

          {api.tags.length > 0 && (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mb: 2 }}>
              {api.tags.slice(0, 3).map((tag) => (
                <Chip key={tag} size="small" variant="outlined" label={tag} />
              ))}
              {api.tags.length > 3 && (
                <Chip size="small" variant="outlined" label={`+${api.tags.length - 3}`} />
              )}
            </Stack>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ApiIcon fontSize="small" color="action" />
              <Typography variant="caption">{api.endpoints_count} endpoints</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <DataObject fontSize="small" color="action" />
              <Typography variant="caption">{api.schemas_count} schemas</Typography>
            </Box>
          </Box>
        </CardContent>
        
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <Typography variant="caption" color="text.secondary">
              Updated {new Date(api.updated_at).toLocaleDateString()}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title="View Details">
                <IconButton 
                  size="small" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDetails(api);
                  }}
                >
                  <Visibility fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete API">
                <IconButton 
                  size="small" 
                  color="error" 
                  onClick={(e) => handleDeleteClick(api, e)}
                  disabled={deleteAPI.isPending}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </CardActions>
      </Card>
    </Grid>
  );

  // Render API list item
  const renderAPIListItem = (api: API) => (
    <Paper key={api.id} sx={{ p: 2, mb: 1 }}>
      <Grid container alignItems="center" spacing={2}>
        <Grid item xs>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Typography variant="h6">{api.title}</Typography>
            <Typography variant="body2" color="text.secondary">v{api.version}</Typography>
            <Chip
              size="small"
              label={api.status}
              color={
                api.status === 'active' ? 'success' :
                api.status === 'deprecated' ? 'warning' :
                api.status === 'beta' ? 'info' : 'default'
              }
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {api.description || 'No description available'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Typography variant="caption">
              <ApiIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
              {api.endpoints_count} endpoints
            </Typography>
            <Typography variant="caption">
              <DataObject fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
              {api.schemas_count} schemas
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Updated {new Date(api.updated_at).toLocaleDateString()}
            </Typography>
          </Box>
        </Grid>
        <Grid item>
          <Stack direction="row" spacing={1}>
            <Tooltip title="View Details">
              <IconButton 
                size="small" 
                onClick={() => handleViewDetails(api)}
              >
                <Visibility />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton size="small">
                <Edit />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton 
                size="small" 
                color="error" 
                onClick={(e) => handleDeleteClick(api, e)}
                disabled={deleteAPI.isPending}
              >
                <Delete />
              </IconButton>
            </Tooltip>
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  );

  // Render content based on view mode
  const renderContent = () => {
    if (currentLoading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (currentError) {
      return (
        <Alert 
          severity="error" 
          action={
            <Button color="inherit" size="small" onClick={handleRefresh}>
              Retry
            </Button>
          }
          sx={{ mb: 3 }}
        >
          {typeof currentError === 'string' ? currentError : currentError?.message || 'An error occurred'}
        </Alert>
      );
    }

    if (!apis || apis.length === 0) {
      return (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <ApiIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No APIs found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchQuery ? 'Try adjusting your search criteria' : 'Get started by registering your first API'}
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register API
          </Button>
        </Paper>
      );
    }

    if (viewMode === 'grid') {
      return (
        <Grid container spacing={3}>
          {apis.map(renderAPICard)}
        </Grid>
      );
    } else {
      return (
        <Box>
          {apis.map(renderAPIListItem)}
        </Box>
      );
    }
  };

  // Render pagination
  const renderPagination = () => {
    if (!pagination.totalPages || pagination.totalPages <= 1) return null;

    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 4 }}>
        <Pagination
          count={pagination.totalPages}
          page={pagination.page}
          onChange={handlePageChange}
          color="primary"
          showFirstButton
          showLastButton
        />
        
        <FormControl size="small">
          <InputLabel>Per Page</InputLabel>
          <Select
            value={pagination.pageSize}
            label="Per Page"
            onChange={(e) => handlePageSizeChange(e.target.value as number)}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>
      </Box>
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          API Catalog
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Discover, manage, and register APIs in your organization
        </Typography>
      </Box>

      {/* Statistics */}
      {renderStatistics()}

      {/* Toolbar */}
      {renderToolbar()}

      {/* Content */}
      {renderContent()}

      {/* Pagination */}
      {renderPagination()}

      {/* Modals */}
      {selectedAPI && (
        <APIDetailsModal
          api={selectedAPI}
          open={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedAPI(null);
          }}
        />
      )}

      <RegisterAPIModal
        open={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Delete API
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete the API <strong>{apiToDelete?.title}</strong>? 
            This action will permanently remove the API and all its related data including 
            endpoints, schemas, and relationships. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={deleteAPI.isPending}
          >
            {deleteAPI.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default APICatalog;
