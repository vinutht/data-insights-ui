import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  InputAdornment,
  Grid,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  Divider,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Api as ApiIcon,
  DataObject,
  FilterList,
} from '@mui/icons-material';

/**
 * Debug version of APICatalog component with search and register functionality
 */
const APICatalogDebug: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apis, setApis] = useState<any[]>([]);
  const [filteredApis, setFilteredApis] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  // API details state
  const [selectedApi, setSelectedApi] = useState<any | null>(null);
  const [apiDetails, setApiDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // Register modal state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerTabValue, setRegisterTabValue] = useState(0);
  const [registerLoading, setRegisterLoading] = useState(false);
  
  // Register form state
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tagsInput, setTagsInput] = useState('');

  const addDebugMessage = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugInfo(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[APICatalog Debug] ${message}`);
  };

  // Filter APIs based on search query and status
  const filterApis = (apisList: any[], query: string, status: string) => {
    let filtered = apisList;
    
    if (query) {
      const lowercaseQuery = query.toLowerCase();
      filtered = filtered.filter(api => 
        (api.name || '').toLowerCase().includes(lowercaseQuery) ||
        (api.title || '').toLowerCase().includes(lowercaseQuery) ||
        (api.description || '').toLowerCase().includes(lowercaseQuery) ||
        (api.tags || []).some((tag: string) => tag.toLowerCase().includes(lowercaseQuery))
      );
      addDebugMessage(`Filtered by search "${query}": ${filtered.length} results`);
    }
    
    if (status) {
      filtered = filtered.filter(api => api.status === status);
      addDebugMessage(`Filtered by status "${status}": ${filtered.length} results`);
    }
    
    return filtered;
  };

  // Update filtered APIs when search/filter changes
  useEffect(() => {
    const filtered = filterApis(apis, searchQuery, statusFilter);
    setFilteredApis(filtered);
  }, [apis, searchQuery, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    setDebugInfo([]);
    
    try {
      const baseUrl = 'http://localhost:5000/api/v1/catalog';
      
      addDebugMessage('Starting data fetch...');
      
      // Fetch statistics
      addDebugMessage('Fetching statistics...');
      const statsResponse = await fetch(`${baseUrl}/statistics`);
      addDebugMessage(`Statistics response: ${statsResponse.status}`);
      
      if (!statsResponse.ok) {
        throw new Error(`Statistics failed: ${statsResponse.status}`);
      }
      
      const statsData = await statsResponse.json();
      addDebugMessage(`Statistics data received: ${JSON.stringify(statsData).slice(0, 100)}...`);
      
      if (statsData.data && statsData.data.statistics) {
        setStatistics(statsData.data.statistics);
        addDebugMessage('Statistics stored successfully');
      } else {
        addDebugMessage('WARNING: Unexpected statistics structure');
      }
      
      // Fetch APIs
      addDebugMessage('Fetching APIs list...');
      const apisResponse = await fetch(`${baseUrl}/apis?offset=0&limit=20`);
      addDebugMessage(`APIs response: ${apisResponse.status}`);
      
      if (!apisResponse.ok) {
        throw new Error(`APIs failed: ${apisResponse.status}`);
      }
      
      const apisData = await apisResponse.json();
      addDebugMessage(`APIs data received: ${JSON.stringify(apisData).slice(0, 100)}...`);
      
      if (apisData.data && apisData.data.apis) {
        const apisArray = apisData.data.apis;
        addDebugMessage(`Found ${apisArray.length} APIs in response`);
        
        // Transform APIs data
        const transformedApis = apisArray.map((api: any, index: number) => {
          addDebugMessage(`Transforming API ${index + 1}: ${api.name || api.api_id}`);
          return {
            id: api.api_id || api.id,
            name: api.name || api.title,
            title: api.title || api.name,
            version: api.version,
            description: api.description,
            status: api.status || 'active',
            tags: api.tags || [],
            created_at: api.created_at || api.created_date,
            updated_at: api.updated_at || api.last_modified,
            endpoints_count: api.endpoints_count || 0,
            schemas_count: api.schemas_count || 0,
          };
        });
        
        setApis(transformedApis);
        addDebugMessage(`Successfully transformed and stored ${transformedApis.length} APIs`);
        
        // Initialize filtered APIs
        const filtered = filterApis(transformedApis, searchQuery, statusFilter);
        setFilteredApis(filtered);
      } else {
        addDebugMessage('WARNING: Unexpected APIs structure');
        addDebugMessage(`Available keys: ${Object.keys(apisData)}`);
        if (apisData.data) {
          addDebugMessage(`Data keys: ${Object.keys(apisData.data)}`);
        }
      }
      
      addDebugMessage('Data fetch completed successfully');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      addDebugMessage(`ERROR: ${errorMessage}`);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch detailed API information including endpoints
  const fetchApiDetails = async (apiId: string) => {
    setDetailsLoading(true);
    setApiDetails(null);
    
    try {
      const baseUrl = 'http://localhost:5000/api/v1/catalog';
      addDebugMessage(`Fetching details for API: ${apiId}`);
      
      const response = await fetch(`${baseUrl}/apis/${apiId}`);
      addDebugMessage(`API details response: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch API details: ${response.status}`);
      }
      
      const detailsData = await response.json();
      addDebugMessage(`API details received: ${JSON.stringify(detailsData).slice(0, 200)}...`);
      
      if (detailsData.data) {
        setApiDetails(detailsData.data);
        addDebugMessage('API details stored successfully');
      } else {
        addDebugMessage('WARNING: Unexpected API details structure');
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      addDebugMessage(`ERROR fetching API details: ${errorMessage}`);
      setError(`Failed to load API details: ${errorMessage}`);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Handle API card click
  const handleApiClick = async (api: any) => {
    setSelectedApi(api);
    setIsDetailsModalOpen(true);
    await fetchApiDetails(api.id);
  };

  // Register API from URL
  const handleRegisterFromURL = async () => {
    if (!urlInput.trim()) {
      addDebugMessage('ERROR: URL is required');
      return;
    }

    setRegisterLoading(true);
    
    try {
      const baseUrl = 'http://localhost:5000/api/v1/catalog';
      addDebugMessage(`Registering API from URL: ${urlInput}`);
      
      const payload = {
        spec_url: urlInput.trim(),
        tags: tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(Boolean) : []
      };
      
      const response = await fetch(`${baseUrl}/register/url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      addDebugMessage(`Register URL response: ${response.status}`);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Registration failed: ${response.status} - ${errorData}`);
      }
      
      const result = await response.json();
      addDebugMessage(`API registered successfully: ${result.data?.title || 'Unknown'}`);
      
      // Reset form and close modal
      setUrlInput('');
      setTagsInput('');
      setIsRegisterModalOpen(false);
      
      // Refresh the APIs list
      await fetchData();
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      addDebugMessage(`Registration error: ${errorMessage}`);
      setError(errorMessage);
    } finally {
      setRegisterLoading(false);
    }
  };

  // Register API from file
  const handleRegisterFromFile = async () => {
    if (!selectedFile) {
      addDebugMessage('ERROR: File is required');
      return;
    }

    setRegisterLoading(true);
    
    try {
      const baseUrl = 'http://localhost:5000/api/v1/catalog';
      addDebugMessage(`Registering API from file: ${selectedFile.name}`);
      
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      if (tagsInput) {
        formData.append('tags', tagsInput);
      }
      
      const response = await fetch(`${baseUrl}/register/file`, {
        method: 'POST',
        body: formData,
      });
      
      addDebugMessage(`Register file response: ${response.status}`);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Registration failed: ${response.status} - ${errorData}`);
      }
      
      const result = await response.json();
      addDebugMessage(`API registered successfully: ${result.data?.title || 'Unknown'}`);
      
      // Reset form and close modal
      setSelectedFile(null);
      setTagsInput('');
      setIsRegisterModalOpen(false);
      
      // Refresh the APIs list
      await fetchData();
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      addDebugMessage(`Registration error: ${errorMessage}`);
      setError(errorMessage);
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('');
    addDebugMessage('Filters cleared');
  };

  useEffect(() => {
    addDebugMessage('Component mounted - initiating data fetch');
    fetchData();
  }, []);

  const renderDebugInfo = () => (
    <Paper sx={{ p: 2, mb: 3, backgroundColor: '#f5f5f5' }}>
      <Typography variant="h6" gutterBottom>
        Debug Information
      </Typography>
      <Box sx={{ maxHeight: 200, overflow: 'auto', fontFamily: 'monospace', fontSize: '0.8rem' }}>
        {debugInfo.map((message, index) => (
          <div key={index} style={{ marginBottom: 2 }}>
            {message}
          </div>
        ))}
      </Box>
    </Paper>
  );

  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Statistics
        </Typography>
        <Stack direction="row" spacing={2}>
          <Card variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {statistics.total_apis || 0}
            </Typography>
            <Typography variant="caption">Total APIs</Typography>
          </Card>
          
          <Card variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
            <Typography variant="h4" color="secondary">
              {statistics.total_endpoints || 0}
            </Typography>
            <Typography variant="caption">Endpoints</Typography>
          </Card>
          
          <Card variant="outlined" sx={{ p: 1, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {statistics.active_apis || 0}
            </Typography>
            <Typography variant="caption">Active</Typography>
          </Card>
        </Stack>
      </Paper>
    );
  };

  const renderToolbar = () => (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
        {/* Search */}
        <TextField
          fullWidth
          variant="outlined"
          size="small"
          placeholder="Search APIs by name, description, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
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
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="deprecated">Deprecated</MenuItem>
            <MenuItem value="beta">Beta</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
          </Select>
        </FormControl>

        {/* Actions */}
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setIsRegisterModalOpen(true)}
          >
            Register API
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchData}
            disabled={loading}
          >
            Refresh
          </Button>

          {(searchQuery || statusFilter) && (
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={handleClearFilters}
            >
              Clear Filters
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );

  const renderAPIs = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={fetchData}>
            Retry
          </Button>
        }>
          {error}
        </Alert>
      );
    }

    if (!filteredApis || filteredApis.length === 0) {
      const isFiltered = searchQuery || statusFilter;
      return (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            {isFiltered ? 'No matching APIs found' : 'No APIs found'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {isFiltered ? 'Try adjusting your search criteria' : 'The APIs array is empty or undefined'}
          </Typography>
          {isFiltered && (
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={handleClearFilters}
              sx={{ mt: 2 }}
            >
              Clear Filters
            </Button>
          )}
        </Paper>
      );
    }

    return (
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          APIs ({filteredApis.length}{apis.length !== filteredApis.length ? ` of ${apis.length}` : ''})
        </Typography>
        <Stack spacing={2}>
          {filteredApis.map((api, index) => (
            <Card 
              key={api.id || index} 
              variant="outlined"
              sx={{ 
                cursor: 'pointer',
                '&:hover': {
                  elevation: 2,
                  boxShadow: (theme) => theme.shadows[2]
                }
              }}
              onClick={() => handleApiClick(api)}
            >
              <CardContent>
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
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ApiIcon fontSize="small" color="action" />
                    <Typography variant="caption">{api.endpoints_count}</Typography>
                    <DataObject fontSize="small" color="action" />
                    <Typography variant="caption">{api.schemas_count}</Typography>
                  </Box>
                </Box>

                <Typography variant="h6">
                  {api.title || api.name} 
                  <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    v{api.version}
                  </Typography>
                </Typography>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  ID: {api.id}
                </Typography>
                
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {api.description?.slice(0, 150)}{api.description?.length > 150 ? '...' : ''}
                </Typography>

                {api.tags && api.tags.length > 0 && (
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mb: 1 }}>
                    {api.tags.slice(0, 3).map((tag: string) => (
                      <Chip key={tag} size="small" variant="outlined" label={tag} />
                    ))}
                    {api.tags.length > 3 && (
                      <Chip size="small" variant="outlined" label={`+${api.tags.length - 3}`} />
                    )}
                  </Stack>
                )}

                {api.created_at && (
                  <Typography variant="caption" color="text.secondary">
                    Created: {new Date(api.created_at).toLocaleDateString()}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Paper>
    );
  };

  const renderRegisterModal = () => (
    <Dialog 
      open={isRegisterModalOpen} 
      onClose={() => setIsRegisterModalOpen(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        Register New API
      </DialogTitle>
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs 
            value={registerTabValue} 
            onChange={(_, newValue) => setRegisterTabValue(newValue)}
          >
            <Tab label="From URL" />
            <Tab label="Upload File" />
          </Tabs>
        </Box>

        {registerTabValue === 0 && (
          <Stack spacing={3}>
            <Typography variant="body2" color="text.secondary">
              Register an API by providing the URL to its OpenAPI specification.
            </Typography>
            
            <TextField
              fullWidth
              label="OpenAPI Specification URL"
              placeholder="https://example.com/api/openapi.yaml"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              helperText="Enter the URL to the OpenAPI/Swagger specification file"
            />
            
            <TextField
              fullWidth
              label="Tags (optional)"
              placeholder="api, v1, public"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              helperText="Comma-separated tags for better organization"
            />
          </Stack>
        )}

        {registerTabValue === 1 && (
          <Stack spacing={3}>
            <Typography variant="body2" color="text.secondary">
              Upload an OpenAPI specification file (YAML or JSON format).
            </Typography>
            
            <Box>
              <input
                type="file"
                accept=".yaml,.yml,.json"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button
                  variant="outlined"
                  component="span"
                  fullWidth
                  sx={{ p: 2, textAlign: 'center' }}
                >
                  {selectedFile ? selectedFile.name : 'Choose OpenAPI File'}
                </Button>
              </label>
            </Box>
            
            <TextField
              fullWidth
              label="Tags (optional)"
              placeholder="api, v1, public"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              helperText="Comma-separated tags for better organization"
            />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setIsRegisterModalOpen(false)}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={registerTabValue === 0 ? handleRegisterFromURL : handleRegisterFromFile}
          disabled={registerLoading || (registerTabValue === 0 ? !urlInput.trim() : !selectedFile)}
        >
          {registerLoading ? <CircularProgress size={20} /> : 'Register API'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderDetailsModal = () => (
    <Dialog 
      open={isDetailsModalOpen} 
      onClose={() => setIsDetailsModalOpen(false)}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6">
              {selectedApi?.title || selectedApi?.name}
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                v{selectedApi?.version}
              </Typography>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ID: {selectedApi?.id}
            </Typography>
          </Box>
          <Chip
            size="small"
            label={selectedApi?.status}
            color={
              selectedApi?.status === 'active' ? 'success' :
              selectedApi?.status === 'deprecated' ? 'warning' :
              selectedApi?.status === 'beta' ? 'info' : 'default'
            }
          />
        </Box>
      </DialogTitle>
      <DialogContent>
        {detailsLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : apiDetails ? (
          <Stack spacing={3}>
            {/* API Description */}
            {selectedApi?.description && (
              <Box>
                <Typography variant="h6" gutterBottom>Description</Typography>
                <Typography variant="body2">{selectedApi.description}</Typography>
              </Box>
            )}

            {/* Tags */}
            {selectedApi?.tags && selectedApi.tags.length > 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>Tags</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {selectedApi.tags.map((tag: string) => (
                    <Chip key={tag} size="small" variant="outlined" label={tag} />
                  ))}
                </Stack>
              </Box>
            )}

            {/* Statistics */}
            <Box>
              <Typography variant="h6" gutterBottom>Statistics</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">{selectedApi?.endpoints_count || 0}</Typography>
                    <Typography variant="body2">Endpoints</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary">{selectedApi?.schemas_count || 0}</Typography>
                    <Typography variant="body2">Schemas</Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>

            {/* Endpoints */}
            {apiDetails.endpoints && apiDetails.endpoints.length > 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>Endpoints</Typography>
                <Stack spacing={2}>
                  {apiDetails.endpoints.map((endpoint: any, index: number) => (
                    <Card key={index} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Chip
                              size="small"
                              label={endpoint.method?.toUpperCase() || 'GET'}
                              color={
                                endpoint.method === 'get' ? 'primary' :
                                endpoint.method === 'post' ? 'success' :
                                endpoint.method === 'put' ? 'warning' :
                                endpoint.method === 'delete' ? 'error' : 'default'
                              }
                            />
                            <Typography variant="h6" component="code" sx={{ fontFamily: 'monospace' }}>
                              {endpoint.path}
                            </Typography>
                          </Box>
                        </Box>
                        
                        {endpoint.summary && (
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {endpoint.summary}
                          </Typography>
                        )}
                        
                        {endpoint.description && (
                          <Typography variant="body2" color="text.secondary">
                            {endpoint.description}
                          </Typography>
                        )}

                        {endpoint.parameters && endpoint.parameters.length > 0 && (
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle2" gutterBottom>Parameters:</Typography>
                            <Stack spacing={1}>
                              {endpoint.parameters.map((param: any, paramIndex: number) => (
                                <Box key={paramIndex} sx={{ ml: 2 }}>
                                  <Typography variant="body2" component="code" sx={{ fontFamily: 'monospace' }}>
                                    {param.name} ({param.type || 'string'}) 
                                    {param.required && <span style={{ color: 'red' }}>*</span>}
                                  </Typography>
                                  {param.description && (
                                    <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                      - {param.description}
                                    </Typography>
                                  )}
                                </Box>
                              ))}
                            </Stack>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Box>
            )}

            {/* Raw API Details for debugging */}
            <Box>
              <Typography variant="h6" gutterBottom>Debug Information</Typography>
              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="body2" component="pre" sx={{ 
                  fontFamily: 'monospace', 
                  fontSize: '0.8rem',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {JSON.stringify(apiDetails, null, 2)}
                </Typography>
              </Paper>
            </Box>
          </Stack>
        ) : (
          <Alert severity="info">
            No detailed information available for this API.
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setIsDetailsModalOpen(false)}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          API Catalog Debug
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchData}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {renderDebugInfo()}
      {renderStatistics()}
      {renderToolbar()}
      {renderAPIs()}
      {renderRegisterModal()}
      {renderDetailsModal()}
    </Box>
  );
};

export default APICatalogDebug;
