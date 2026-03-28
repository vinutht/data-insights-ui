import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Card,
  CardContent,
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';

const GridDebugView: React.FC = () => {
  const [debugData, setDebugData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Direct API call to see raw data
      const response = await fetch('http://localhost:5000/api/v1/catalog/apis');
      const data = await response.json();
      
      console.log('Raw API Response:', data);
      setDebugData(data);
      
    } catch (err) {
      console.error('Debug fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const transformAPIData = (apiData: any) => {
    return {
      id: apiData.api_id || apiData.id,
      name: apiData.name || apiData.title,
      title: apiData.title || apiData.name,
      version: apiData.version,
      description: apiData.description,
      status: apiData.status || 'active',
      tags: apiData.tags || [],
      created_at: apiData.created_at || apiData.created_date,
      updated_at: apiData.updated_at || apiData.last_modified,
      endpoints_count: apiData.endpoints_count || 0,
      schemas_count: apiData.schemas_count || 0,
      openapi_version: apiData.openapi_version || '3.0.0',
      base_url: apiData.base_url,
      contact_email: apiData.contact_email,
      license_name: apiData.license_name,
      server_urls: apiData.server_urls || [],
    };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <Button color="inherit" size="small" onClick={fetchData}>
            Retry
          </Button>
        }
        sx={{ mb: 3 }}
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Grid Debug View</Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchData}
        >
          Refresh
        </Button>
      </Box>

      {debugData && (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Raw Response Data
              </Typography>
              <pre style={{ 
                fontSize: '12px', 
                backgroundColor: '#f5f5f5', 
                padding: '16px', 
                borderRadius: '4px',
                overflow: 'auto',
                maxHeight: '300px'
              }}>
                {JSON.stringify(debugData, null, 2)}
              </pre>
            </CardContent>
          </Card>

          {debugData.data && debugData.data.apis && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Transformed API Data (First API)
                </Typography>
                {debugData.data.apis.length > 0 ? (
                  <pre style={{ 
                    fontSize: '12px', 
                    backgroundColor: '#f0f8ff', 
                    padding: '16px', 
                    borderRadius: '4px',
                    overflow: 'auto'
                  }}>
                    {JSON.stringify(transformAPIData(debugData.data.apis[0]), null, 2)}
                  </pre>
                ) : (
                  <Typography color="text.secondary">
                    No APIs found
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Debug Summary
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2">
                  <strong>Response Status:</strong> {debugData.message ? 'Success' : 'Unknown'}
                </Typography>
                <Typography variant="body2">
                  <strong>Data Structure:</strong> {debugData.data ? 'Present' : 'Missing'}
                </Typography>
                <Typography variant="body2">
                  <strong>APIs Array:</strong> {debugData.data?.apis ? `${debugData.data.apis.length} items` : 'Missing'}
                </Typography>
                <Typography variant="body2">
                  <strong>Total Count:</strong> {debugData.data?.total_count ?? 'Not provided'}
                </Typography>
                {debugData.data?.apis?.length > 0 && (
                  <>
                    <Typography variant="body2">
                      <strong>First API ID:</strong> {debugData.data.apis[0].api_id || 'Missing'}
                    </Typography>
                    <Typography variant="body2">
                      <strong>First API Name:</strong> {debugData.data.apis[0].name || 'Missing'}
                    </Typography>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default GridDebugView;
