import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Chip,
  Tab,
  Tabs,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
  Collapse,
  Alert,
  CircularProgress,
  Stack,
  Card,
  CardContent,
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore,
  ExpandLess,
  Api as ApiIcon,
  DataObject,
  Security,
  Link,
  Code,
} from '@mui/icons-material';
import { useAPIDetails } from '@/hooks/useAPICatalog';
import type { API, APIDetails, APIEndpoint, APISchema } from '@/types/apiCatalog';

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
      id={`api-details-tabpanel-${index}`}
      aria-labelledby={`api-details-tab-${index}`}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

interface APIDetailsModalProps {
  api: API;
  open: boolean;
  onClose: () => void;
}

export const APIDetailsModal: React.FC<APIDetailsModalProps> = ({
  api,
  open,
  onClose,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [expandedEndpoints, setExpandedEndpoints] = useState<Set<string>>(new Set());
  const [expandedSchemas, setExpandedSchemas] = useState<Set<string>>(new Set());

  const { 
    data: apiDetails, 
    isLoading, 
    error 
  } = useAPIDetails(
    api?.id || null, 
    true, 
    open && !!api?.id
  );

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const toggleEndpoint = (endpointId: string) => {
    const newExpanded = new Set(expandedEndpoints);
    if (newExpanded.has(endpointId)) {
      newExpanded.delete(endpointId);
    } else {
      newExpanded.add(endpointId);
    }
    setExpandedEndpoints(newExpanded);
  };

  const toggleSchema = (schemaId: string) => {
    const newExpanded = new Set(expandedSchemas);
    if (newExpanded.has(schemaId)) {
      newExpanded.delete(schemaId);
    } else {
      newExpanded.add(schemaId);
    }
    setExpandedSchemas(newExpanded);
  };

  const getMethodColor = (method: string | undefined) => {
    if (!method) return 'default';
    switch (method.toLowerCase()) {
      case 'get': return 'success';
      case 'post': return 'primary';
      case 'put': return 'warning';
      case 'delete': return 'error';
      case 'patch': return 'info';
      default: return 'default';
    }
  };

  const renderBasicInfo = (details: APIDetails) => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              General Information
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Title</Typography>
              <Typography variant="body1">{details.title}</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Version</Typography>
              <Typography variant="body1">{details.version}</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Chip
                size="small"
                label={details.status}
                color={
                  details.status === 'active' ? 'success' :
                  details.status === 'deprecated' ? 'warning' :
                  details.status === 'beta' ? 'info' : 'default'
                }
              />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">OpenAPI Version</Typography>
              <Typography variant="body1">{details.openapi_version}</Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Statistics
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Endpoints</Typography>
              <Typography variant="body1">{details.endpoints_count}</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Schemas</Typography>
              <Typography variant="body1">{details.schemas_count}</Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Created</Typography>
              <Typography variant="body1">
                {new Date(details.created_at).toLocaleDateString()}
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">Last Updated</Typography>
              <Typography variant="body1">
                {new Date(details.updated_at).toLocaleDateString()}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {details.description && (
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1">{details.description}</Typography>
            </CardContent>
          </Card>
        </Grid>
      )}

      {details.tags.length > 0 && (
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tags
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {details.tags.map((tag) => (
                  <Chip key={tag} size="small" variant="outlined" label={tag} />
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      )}

      {details.server_urls.length > 0 && (
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Servers
              </Typography>
              <List dense>
                {details.server_urls.map((url, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={url}
                      secondary="Server URL"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );

  const renderEndpoints = (endpoints: APIEndpoint[]) => (
    <Box>
      {endpoints.length === 0 ? (
        <Alert severity="info">No endpoints found for this API.</Alert>
      ) : (
        endpoints.map((endpoint) => (
          <Paper key={endpoint.id} sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
            <Box
              sx={{
                p: 2,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
              onClick={() => toggleEndpoint(endpoint.id)}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip
                  size="small"
                  label={endpoint.method}
                  color={getMethodColor(endpoint.method) as any}
                  sx={{ minWidth: 70 }}
                />
                <Typography variant="h6" component="span">
                  {endpoint.path}
                </Typography>
              </Box>
              <IconButton size="small">
                {expandedEndpoints.has(endpoint.id) ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>

            <Collapse in={expandedEndpoints.has(endpoint.id)}>
              <Divider />
              <Box sx={{ p: 2 }}>
                {endpoint.summary && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Summary
                    </Typography>
                    <Typography variant="body2">{endpoint.summary}</Typography>
                  </Box>
                )}

                {endpoint.description && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Description
                    </Typography>
                    <Typography variant="body2">{endpoint.description}</Typography>
                  </Box>
                )}

                {endpoint.parameters && endpoint.parameters.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Parameters
                    </Typography>
                    <List dense>
                      {endpoint.parameters.map((param, index) => (
                        <ListItem key={index} sx={{ pl: 0 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" component="strong">
                                  {param.name}
                                </Typography>
                                <Chip size="small" label={param.in} variant="outlined" />
                                {param.required && (
                                  <Chip size="small" label="Required" color="error" variant="outlined" />
                                )}
                              </Box>
                            }
                            secondary={param.description || `Type: ${param.schema_type}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                {endpoint.responses && endpoint.responses.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Responses
                    </Typography>
                    <List dense>
                      {endpoint.responses.map((response, index) => (
                        <ListItem key={index} sx={{ pl: 0 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  size="small"
                                  label={response.status_code}
                                  color={
                                    response.status_code.startsWith('2') ? 'success' :
                                    response.status_code.startsWith('4') ? 'warning' :
                                    response.status_code.startsWith('5') ? 'error' : 'default'
                                  }
                                  variant="outlined"
                                />
                                {response.content_type && (
                                  <Typography variant="caption" color="text.secondary">
                                    {response.content_type}
                                  </Typography>
                                )}
                              </Box>
                            }
                            secondary={response.description || 'No description'}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                {endpoint.tags && endpoint.tags.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Tags
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {endpoint.tags.map((tag) => (
                        <Chip key={tag} size="small" variant="outlined" label={tag} />
                      ))}
                    </Stack>
                  </Box>
                )}
              </Box>
            </Collapse>
          </Paper>
        ))
      )}
    </Box>
  );

  const renderSchemas = (schemas: APISchema[]) => (
    <Box>
      {schemas.length === 0 ? (
        <Alert severity="info">No schemas found for this API.</Alert>
      ) : (
        schemas.map((schema) => (
          <Paper key={schema.id} sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
            <Box
              sx={{
                p: 2,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
              onClick={() => toggleSchema(schema.id)}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <DataObject />
                <Typography variant="h6">{schema.name}</Typography>
                <Chip size="small" label={schema.type} variant="outlined" />
              </Box>
              <IconButton size="small">
                {expandedSchemas.has(schema.id) ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>

            <Collapse in={expandedSchemas.has(schema.id)}>
              <Divider />
              <Box sx={{ p: 2 }}>
                {schema.description && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Description
                    </Typography>
                    <Typography variant="body2">{schema.description}</Typography>
                  </Box>
                )}

                {schema.properties && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Properties
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'grey.50' }}>
                      <pre style={{ margin: 0, fontSize: '0.75rem', overflow: 'auto' }}>
                        {JSON.stringify(schema.properties, null, 2)}
                      </pre>
                    </Paper>
                  </Box>
                )}

                {schema.required_fields && schema.required_fields.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Required Fields
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {schema.required_fields.map((field) => (
                        <Chip key={field} size="small" label={field} color="error" variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                )}

                {schema.example && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Example
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'grey.50' }}>
                      <pre style={{ margin: 0, fontSize: '0.75rem', overflow: 'auto' }}>
                        {JSON.stringify(schema.example, null, 2)}
                      </pre>
                    </Paper>
                  </Box>
                )}
              </Box>
            </Collapse>
          </Paper>
        ))
      )}
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '90vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ApiIcon />
            <div>
              <Typography variant="h6">{api.title}</Typography>
              <Typography variant="caption" color="text.secondary">
                Version {api.version}
              </Typography>
            </div>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Overview" />
            <Tab label={`Endpoints (${api.endpoints_count})`} />
            <Tab label={`Schemas (${api.schemas_count})`} />
            <Tab label="Security" />
            <Tab label="Relationships" />
          </Tabs>
        </Box>

        <Box sx={{ px: 3 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>
              Failed to load API details: {typeof error === 'string' ? error : error.message}
            </Alert>
          ) : apiDetails ? (
            <>
              <TabPanel value={tabValue} index={0}>
                {renderBasicInfo(apiDetails)}
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                {renderEndpoints(apiDetails.endpoints || [])}
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                {renderSchemas(apiDetails.schemas || [])}
              </TabPanel>

              <TabPanel value={tabValue} index={3}>
                <Box>
                  {apiDetails.security_schemes && apiDetails.security_schemes.length > 0 ? (
                    apiDetails.security_schemes.map((scheme, index) => (
                      <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Security />
                          <Typography variant="h6">{scheme.name}</Typography>
                          <Chip size="small" label={scheme.type} variant="outlined" />
                        </Box>
                        {scheme.description && (
                          <Typography variant="body2" color="text.secondary">
                            {scheme.description}
                          </Typography>
                        )}
                        {scheme.scheme && (
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            <strong>Scheme:</strong> {scheme.scheme}
                          </Typography>
                        )}
                        {scheme.bearer_format && (
                          <Typography variant="body2">
                            <strong>Bearer Format:</strong> {scheme.bearer_format}
                          </Typography>
                        )}
                      </Paper>
                    ))
                  ) : (
                    <Alert severity="info">No security schemes defined for this API.</Alert>
                  )}
                </Box>
              </TabPanel>

              <TabPanel value={tabValue} index={4}>
                <Box>
                  {apiDetails.relationships && apiDetails.relationships.length > 0 ? (
                    apiDetails.relationships.map((relationship, index) => (
                      <Paper key={index} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Link />
                          <Typography variant="h6">{relationship.relationship_type}</Typography>
                        </Box>
                        <Typography variant="body2">
                          <strong>Target API:</strong> {relationship.target_api_id}
                        </Typography>
                        {relationship.description && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {relationship.description}
                          </Typography>
                        )}
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                          Created: {new Date(relationship.created_at).toLocaleDateString()}
                        </Typography>
                      </Paper>
                    ))
                  ) : (
                    <Alert severity="info">No relationships defined for this API.</Alert>
                  )}
                </Box>
              </TabPanel>
            </>
          ) : null}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" startIcon={<Code />}>
          View Spec
        </Button>
      </DialogActions>
    </Dialog>
  );
};
