import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { useAPICatalogStore } from '@/store/apiCatalogStore';
import { useAPIs } from '@/hooks/useAPICatalog';

const SimpleCatalogTest: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  
  // Get store data
  const { apis, isLoading, error } = useAPICatalogStore();
  
  // Use the hook to fetch data
  const { 
    data: apiListData, 
    isLoading: hookLoading, 
    error: hookError 
  } = useAPIs({}, 0, 20, true);

  const addDebug = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugInfo(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };

  useEffect(() => {
    addDebug('Component mounted');
    addDebug(`Store - APIs: ${apis?.length || 0}, Loading: ${isLoading}, Error: ${error || 'none'}`);
    addDebug(`Hook - Data: ${apiListData ? 'present' : 'null'}, Loading: ${hookLoading}, Error: ${hookError?.message || 'none'}`);
    
    // Log the actual API data if available
    if (apis && apis.length > 0 && apis[0]) {
      addDebug(`First API: ${apis[0].title || apis[0].name} (ID: ${apis[0].id})`);
    }
  }, [apis, isLoading, error, apiListData, hookLoading, hookError]);

  const handleTestDirectAPI = async () => {
    addDebug('Testing direct API call...');
    try {
      const response = await fetch('http://localhost:5000/api/v1/catalog/apis');
      const data = await response.json();
      addDebug(`Direct API call success: ${data.data?.apis?.length || 0} APIs`);
    } catch (err) {
      addDebug(`Direct API call failed: ${err}`);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Simple Catalog Test
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Button variant="contained" onClick={handleTestDirectAPI} sx={{ mr: 2 }}>
          Test Direct API
        </Button>
      </Box>

      {/* Store State */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Store State
          </Typography>
          <Typography variant="body2">
            APIs: {apis?.length || 0}
          </Typography>
          <Typography variant="body2">
            Loading: {isLoading.toString()}
          </Typography>
          <Typography variant="body2">
            Error: {error || 'none'}
          </Typography>
        </CardContent>
      </Card>

      {/* Hook State */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Hook State
          </Typography>
          <Typography variant="body2">
            Data: {apiListData ? 'present' : 'null'}
          </Typography>
          <Typography variant="body2">
            Loading: {hookLoading.toString()}
          </Typography>
          <Typography variant="body2">
            Error: {hookError?.message || 'none'}
          </Typography>
        </CardContent>
      </Card>

      {/* Debug Log */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Debug Log
          </Typography>
          <Box sx={{ 
            maxHeight: 200, 
            overflow: 'auto', 
            fontFamily: 'monospace', 
            fontSize: '0.8rem',
            bgcolor: '#f5f5f5',
            p: 1,
            borderRadius: 1
          }}>
            {debugInfo.map((info, index) => (
              <div key={index}>{info}</div>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* API List */}
      {apis && apis.length > 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              APIs Found ({apis.length})
            </Typography>
            {apis.map((api, index) => (
              <Box key={api.id || index} sx={{ mb: 1, p: 1, border: 1, borderColor: 'grey.300', borderRadius: 1 }}>
                <Typography variant="subtitle2">{api.title || api.name}</Typography>
                <Typography variant="body2" color="text.secondary">ID: {api.id}</Typography>
                <Typography variant="body2" color="text.secondary">Version: {api.version}</Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info">
          No APIs found in store
        </Alert>
      )}
    </Box>
  );
};

export default SimpleCatalogTest;
