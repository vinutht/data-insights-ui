import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  CircularProgress,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Alert
} from '@mui/material';

interface QueryResult {
  columns: string[];
  rows: any[][]; // normalized matrix aligned to columns order
  rawRowsCount: number;
  elapsed_ms?: number;
  errors?: Record<string, any> | null;
}

// Proxy endpoint (served by FastAPI backend) to avoid browser CORS issues when calling the engine.
// The backend FastAPI already has CORSMiddleware configured to allow the frontend origin.
// We POST the SQL to the proxy: /api/v1/sql/execute -> backend calls engine at :8080 internally.
// If you still want direct-to-engine calls, reintroduce a DIRECT_ENGINE_ENDPOINT and add fallback logic.
const API_BASE = 'http://localhost:5000';
const PROXY_SQL_ENDPOINT = `${API_BASE}/api/v1/sql/execute`;

export const SQLWorkbench: React.FC = () => {
  const [sql, setSql] = useState<string>('SELECT * FROM "api"."glpdevicesapi_get_devices" LIMIT 10;');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);

  const canRun = sql.trim().length > 0 && !executing;

  const runQuery = async () => {
    setExecuting(true);
    setError(null);
    setResult(null);
    try {
      const resp = await fetch(PROXY_SQL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql })
      });
      if (!resp.ok) {
        throw new Error(`Server responded ${resp.status}`);
      }
      const data = await resp.json();
      // Proxy returns shape: { success, data: { columns, rows, elapsed_ms, raw_rows, engine_status }, error? }
      if (!data.success) {
        throw new Error(data.error || 'Execution failed');
      }
      const proxyData = data.data || {};
      let columns: string[] = Array.isArray(proxyData.columns) ? proxyData.columns : [];
      let matrix: any[][] = Array.isArray(proxyData.rows) ? proxyData.rows : [];

      // Fallback: If rows appear to be list of objects instead of matrix, infer columns.
      if (matrix.length && !Array.isArray(matrix[0])) {
        const rowsObj = matrix as any[];
        const colOrder: string[] = [];
        const seen = new Set<string>();
        for (const r of rowsObj) {
          if (r && typeof r === 'object' && !Array.isArray(r)) {
            Object.keys(r).forEach(k => { if (!seen.has(k)) { seen.add(k); colOrder.push(k); } });
          }
        }
        columns = colOrder;
        matrix = rowsObj.map(r => columns.map(c => (r && typeof r === 'object') ? r[c] : r));
      }

      setResult({
        columns,
        rows: matrix,
        rawRowsCount: proxyData.raw_rows ?? matrix.length,
        elapsed_ms: proxyData.elapsed_ms,
        errors: proxyData.engine_status?.errors || null
      });
    } catch (e: any) {
      setError(e.message || 'Query failed');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
      <Box>
        <Typography variant="h4" gutterBottom>SQL Workbench</Typography>
        <Typography variant="body2" color="text.secondary">
          Running adhoc queries against the APIs registered in the API Catalog.
        </Typography>
      </Box>
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <TextField
            label="SQL"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            multiline
            minRows={6}
            fullWidth
            placeholder="Write your SQL here"
            InputProps={{ sx: { fontFamily: 'Monaco, monospace', fontSize: 14 } }}
          />
          <Stack spacing={1} sx={{ minWidth: 140 }}>
            <Button variant="contained" disabled={!canRun} onClick={runQuery}>
              {executing ? <CircularProgress size={18} /> : 'Run'}
            </Button>
            <Button variant="outlined" disabled={executing || !sql} onClick={() => setSql('')}>Clear</Button>
            <Button variant="text" disabled={executing} onClick={() => setResult(null)}>Reset Result</Button>
          </Stack>
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
      </Paper>
      <Paper sx={{ p: 2, flex: 1, minHeight: 240, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
          <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>Result</Typography>
          {result?.elapsed_ms != null && (
            <Typography variant="caption" color="text.secondary">{result.elapsed_ms} ms</Typography>
          )}
        </Stack>
        <Divider sx={{ mb: 1 }} />
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {!result && !error && !executing && (
            <Typography variant="body2" color="text.secondary">Run a query to see results.</Typography>
          )}
          {executing && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} />
              <Typography variant="body2">Executing...</Typography>
            </Box>
          )}
          {result && result.errors && (
            <Box sx={{ mb: 1 }}>
              <Alert severity="warning">Execution returned errors (partial / empty result). See console for details.</Alert>
            </Box>
          )}
          {result && result.columns.length > 0 && (
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  {result.columns.map(col => (
                    <TableCell key={col}>{col}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {result.rows.map((r, idx) => (
                  <TableRow key={idx} hover>
                    {result.columns.map((c, ci) => (
                      <TableCell key={ci}>{String(r[ci] ?? '')}</TableCell>
                    ))}
                  </TableRow>
                ))}
                {result.rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={result.columns.length}>
                      <Typography variant="caption" color="text.secondary">No rows returned</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default SQLWorkbench;
