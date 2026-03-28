import React, { useState, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  TextField,
  InputAdornment,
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
  Tabs,
  Tab,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
  PlayArrow as RunIcon,
  AutoAwesome as GenerateIcon,
  Replay as RegenerateIcon,
  DashboardCustomize as DashboardIcon,
  FolderOpen as PackIcon,
  Widgets as TupleIcon,
  BarChart as ChartIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Schedule as PendingIcon,
  Loop as GeneratingIcon,
  Download as ExportIcon,
  InsertChart as RenderChartIcon,
  Close as CloseIcon,
  ImageSearch as HDImageIcon,
  Code as CodeIcon,
} from '@mui/icons-material';
import { useCustomDashboardStore } from '@/store/customDashboardStore';
import { CustomDashboardService } from '@/services/customDashboardService';
import {
  useTuplePacks,
  useTuplesByPack,
  useCreatePack,
  useUpdatePack,
  useDeletePack,
  useUploadProfileCSV,
  useCreateTuple,
  useUpdateTuple,
  useDeleteTuple,
  useRegenerateTuple,
  useExecuteDashboard,
  useRefreshCustomDashboard,
} from '@/hooks/useCustomDashboard';
import { AdvancedTupleModal } from './AdvancedTupleModal';
import { DatasetSpecList } from './DatasetSpecList';
import type {
  TuplePack,
  CustomTuple,
  CreateTuplePackRequest,
  CreateTupleRequest,
  UpdateTupleRequest,
  TupleExecutionResult,
  GenerationStatus,
  CustomChartType,
  ChartRenderRequest,
  ChartRenderResponse,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const generationStatusIcon = (status: GenerationStatus) => {
  switch (status) {
    case 'completed':
      return <SuccessIcon fontSize="small" color="success" />;
    case 'failed':
      return <ErrorIcon fontSize="small" color="error" />;
    case 'generating':
      return <GeneratingIcon fontSize="small" color="info" />;
    case 'pending':
    default:
      return <PendingIcon fontSize="small" color="action" />;
  }
};

const chartLabel = (t: CustomChartType) =>
  t.charAt(0).toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

const CustomDashboard: React.FC = () => {
  // ---- Store ----
  const {
    packs,
    selectedPack,
    tuples,
    executionResults,
    activeTab,
    isLoading,
    error,
    setSelectedPack,
    setActiveTab,
    clearError,
    clearExecutionResults,
  } = useCustomDashboardStore();

  // ---- Local UI state ----
  const [createPackOpen, setCreatePackOpen] = useState(false);
  const [newPackName, setNewPackName] = useState('');
  const [newPackDesc, setNewPackDesc] = useState('');
  const [newPackTags, setNewPackTags] = useState('');

  const [createTupleOpen, setCreateTupleOpen] = useState(false);
  const [newTupleName, setNewTupleName] = useState('');
  const [newTupleDesc, setNewTupleDesc] = useState('');

  const [deletePackOpen, setDeletePackOpen] = useState(false);
  const [packToDelete, setPackToDelete] = useState<TuplePack | null>(null);

  const [deleteTupleOpen, setDeleteTupleOpen] = useState(false);
  const [tupleToDelete, setTupleToDelete] = useState<CustomTuple | null>(null);

  const [advancedTupleOpen, setAdvancedTupleOpen] = useState(false);

  const [detailTuple, setDetailTuple] = useState<CustomTuple | null>(null);
  const [editJson, setEditJson] = useState('');
  const [editJsonError, setEditJsonError] = useState<string | null>(null);

  // Chart rendering (HD image) state
  const [chartImageOpen, setChartImageOpen] = useState(false);
  const [chartImageData, setChartImageData] = useState<ChartRenderResponse | null>(null);
  const [chartImageLoading, setChartImageLoading] = useState<string | null>(null); // tuple_id being rendered

  const [searchQuery, setSearchQuery] = useState('');
  const csvFileRef = useRef<HTMLInputElement | null>(null);
  const profileCsvRef = useRef<HTMLInputElement | null>(null);

  // ---- Queries / Mutations ----
  const { isLoading: packsLoading } = useTuplePacks();
  const { isLoading: tuplesLoading } = useTuplesByPack(
    selectedPack?.pack_id || '',
    undefined,
    0,
    200,
    !!selectedPack,
  );

  const createPackMutation = useCreatePack();
  const updatePackMutation = useUpdatePack();
  const deletePackMutation = useDeletePack();
  const uploadProfileMutation = useUploadProfileCSV();
  const createTupleMutation = useCreateTuple();
  const updateTupleMutation = useUpdateTuple();
  const deleteTupleMutation = useDeleteTuple();
  const regenerateMutation = useRegenerateTuple();
  const executeMutation = useExecuteDashboard();
  const refreshAll = useRefreshCustomDashboard();

  // ---- Chart rendering handler ----
  const handleSaveTuple = useCallback(() => {
    if (!detailTuple) return;
    try {
      const parsed = JSON.parse(editJson);
      // Strip server-managed / read-only fields; send only mutable ones
      const {
        tuple_id: _id,
        pack_id: _pid,
        created_at: _ca,
        updated_at: _ua,
        generation_status: _gs,
        generation_error: _ge,
        tuple_type: _tt,
        ...request
      } = parsed as Record<string, unknown>;
      setEditJsonError(null);
      updateTupleMutation.mutate(
        { tupleId: detailTuple.tuple_id, request: request as UpdateTupleRequest },
        { onSuccess: () => setDetailTuple(null) },
      );
    } catch (e) {
      setEditJsonError(`Invalid JSON — ${(e as Error).message}`);
    }
  }, [detailTuple, editJson, updateTupleMutation]);

  // ---- Chart rendering handler ----
  const handleRenderChart = useCallback(async (result: TupleExecutionResult) => {
    if (!result.visualization || !result.query_result) return;

    setChartImageLoading(result.tuple_id);

    try {
      const request: ChartRenderRequest = {
        chart_type: result.visualization.chart_type,
        query_result: {
          columns: result.query_result.columns,
          data: result.query_result.data,
          row_count: result.query_result.row_count,
        },
        x_axis_column: result.visualization.x_axis_column,
        y_axis_column: result.visualization.y_axis_column,
        title: result.visualization.chart_title || result.question || undefined,
        x_axis_title: result.visualization.x_axis_title,
        y_axis_title: result.visualization.y_axis_title,
        color_column: result.visualization.color_column,
        size_column: result.visualization.size_column,
        template: result.visualization.template ?? null,
        summary_text: result.summary || undefined,
        theme: 'hpe_corporate',
        export_format: 'png',
        dpi: 150,
      };

      const response = await CustomDashboardService.renderChart(request);
      setChartImageData(response);
      setChartImageOpen(true);
    } catch (err: any) {
      console.error('[RenderChart] Failed:', err);
      setChartImageData({
        success: false,
        format: 'png',
        chart_type: result.visualization.chart_type,
        engine_chart_type: '',
        render_time_ms: 0,
        warnings: [],
        error: err?.response?.data?.detail || err?.message || 'Chart rendering failed',
      });
      setChartImageOpen(true);
    } finally {
      setChartImageLoading(null);
    }
  }, []);

  // ---- Handlers ----

  const handleCreatePack = useCallback(() => {
    if (!newPackName.trim()) return;
    const request: CreateTuplePackRequest = {
      name: newPackName.trim(),
      description: newPackDesc.trim() || undefined,
      tags: newPackTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    createPackMutation.mutate(request, {
      onSuccess: (response) => {
        setCreatePackOpen(false);
        setNewPackName('');
        setNewPackDesc('');
        setNewPackTags('');
        // Auto-select the newly created pack and switch to Tuples tab
        if (response.success && response.data) {
          setSelectedPack(response.data);
          setActiveTab('tuples');
        }
      },
    });
  }, [newPackName, newPackDesc, newPackTags, createPackMutation, setSelectedPack, setActiveTab]);

  const handleSelectPack = useCallback(
    (pack: TuplePack) => {
      setSelectedPack(pack);
      setActiveTab('tuples');
    },
    [setSelectedPack, setActiveTab],
  );

  const handleConfirmDeletePack = useCallback(() => {
    if (!packToDelete) return;
    deletePackMutation.mutate(packToDelete.pack_id, {
      onSuccess: () => {
        setDeletePackOpen(false);
        setPackToDelete(null);
        setActiveTab('packs');
      },
    });
  }, [packToDelete, deletePackMutation, setActiveTab]);

  const handleUploadProfile = useCallback(
    (file: File) => {
      if (!selectedPack) return;
      uploadProfileMutation.mutate({
        packId: selectedPack.pack_id,
        file,
      });
    },
    [selectedPack, uploadProfileMutation],
  );

  const handleCreateTuple = useCallback(() => {
    if (!selectedPack || !newTupleDesc.trim()) return;
    const request: CreateTupleRequest = {
      pack_id: selectedPack.pack_id,
      name: newTupleName.trim() || undefined,
      description: newTupleDesc.trim(),
      order_index: tuples.length,
    };
    createTupleMutation.mutate(request, {
      onSuccess: () => {
        setCreateTupleOpen(false);
        setNewTupleName('');
        setNewTupleDesc('');
      },
    });
  }, [selectedPack, newTupleName, newTupleDesc, tuples.length, createTupleMutation]);

  const handleConfirmDeleteTuple = useCallback(() => {
    if (!tupleToDelete) return;
    deleteTupleMutation.mutate(tupleToDelete.tuple_id, {
      onSuccess: () => {
        setDeleteTupleOpen(false);
        setTupleToDelete(null);
      },
    });
  }, [tupleToDelete, deleteTupleMutation]);

  const handleExecute = useCallback(
    (file: File) => {
      if (!selectedPack) return;
      executeMutation.mutate({ packId: selectedPack.pack_id, csvFile: file });
    },
    [selectedPack, executeMutation],
  );

  // ---- Filtered packs ----
  const filteredPacks = packs.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // =====================================================================
  // RENDER HELPERS
  // =====================================================================

  // ---- Header ----
  const renderHeader = () => (
    <Box sx={{ mb: 4 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            <DashboardIcon
              sx={{ mr: 1, verticalAlign: 'middle', fontSize: '2rem' }}
              color="primary"
            />
            Custom Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Build custom dashboards by creating AI-generated portlets from
            plain-English requirements
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh all data">
            <IconButton onClick={refreshAll} disabled={isLoading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  );

  // ---- Error banner ----
  const renderError = () =>
    error ? (
      <Alert severity="error" onClose={clearError} sx={{ mb: 2 }}>
        {error}
      </Alert>
    ) : null;

  // ---- Tabs ----
  const renderTabs = () => (
    <Paper sx={{ mb: 3 }}>
      <Tabs
        value={activeTab}
        onChange={(_e, v) => setActiveTab(v)}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
      >
        <Tab
          icon={<PackIcon />}
          iconPosition="start"
          label="Dashboard Templates"
          value="packs"
        />
        <Tab
          icon={<TupleIcon />}
          iconPosition="start"
          label={
            selectedPack
              ? `Portlets – ${selectedPack.name}`
              : 'Portlets (select a template)'
          }
          value="tuples"
          disabled={!selectedPack}
        />
        <Tab
          icon={<RunIcon />}
          iconPosition="start"
          label="Run Dashboard"
          value="execute"
          disabled={!selectedPack}
        />
      </Tabs>
    </Paper>
  );

  // =======================================================================
  // Packs Tab
  // =======================================================================

  const renderPacksTab = () => (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <TextField
          size="small"
          placeholder="Search packs…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 1, maxWidth: 400 }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreatePackOpen(true)}
        >
          New Template
        </Button>
      </Stack>

      {packsLoading && <LinearProgress sx={{ mb: 2 }} />}

      {filteredPacks.length === 0 && !packsLoading ? (
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            borderStyle: 'dashed',
            borderWidth: 2,
            borderColor: 'divider',
          }}
        >
          <PackIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No Dashboard Templates yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create your first template to begin building a custom dashboard.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreatePackOpen(true)}
          >
            Create Pack
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredPacks.map((pack) => (
            <Grid item xs={12} sm={6} md={4} key={pack.pack_id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 4,
                  },
                  cursor: 'pointer',
                  border:
                    selectedPack?.pack_id === pack.pack_id
                      ? '2px solid'
                      : '1px solid',
                  borderColor:
                    selectedPack?.pack_id === pack.pack_id
                      ? 'primary.main'
                      : 'divider',
                }}
                onClick={() => handleSelectPack(pack)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Typography variant="h6" noWrap>
                      {pack.name}
                    </Typography>
                    <Chip
                      label={pack.status}
                      size="small"
                      color={
                        pack.status === 'active' ? 'success' : 'default'
                      }
                    />
                  </Stack>

                  {pack.description && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mt: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {pack.description}
                    </Typography>
                  )}

                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ mt: 2, flexWrap: 'wrap', gap: 0.5 }}
                  >
                    {pack.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" variant="outlined" />
                    ))}
                  </Stack>

                  <Divider sx={{ my: 1.5 }} />

                  <Stack direction="row" spacing={3}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Portlets
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {pack.tuple_count}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Columns
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {pack.data_profile?.column_count ?? 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Rows
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {(pack.data_profile?.row_count ?? 0).toLocaleString()}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>

                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Tooltip title="View portlets">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPack(pack);
                      }}
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Export pack">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        CustomDashboardService.exportPack(pack.pack_id, pack.name);
                      }}
                    >
                      <ExportIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete pack">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPackToDelete(pack);
                        setDeletePackOpen(true);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Box sx={{ flexGrow: 1 }} />
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(pack.updated_at)}
                  </Typography>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  // =======================================================================
  // Tuples Tab
  // =======================================================================

  const renderTuplesTab = () => {
    if (!selectedPack) {
      return (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Select a Dashboard Template from the Templates tab to view its portlets.
          </Typography>
        </Paper>
      );
    }

    return (
      <Box>
        {/* Pack header & actions */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="h6">{selectedPack.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedPack.description || 'No description'}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              {/* Upload CSV for data profile */}
              <input
                ref={profileCsvRef}
                type="file"
                accept=".csv"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadProfile(f);
                  e.target.value = '';
                }}
              />
              <Tooltip title="Upload CSV to set data profile">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<UploadIcon />}
                  onClick={() => profileCsvRef.current?.click()}
                  disabled={uploadProfileMutation.isPending}
                >
                  {uploadProfileMutation.isPending
                    ? 'Uploading…'
                    : 'Set Profile CSV'}
                </Button>
              </Tooltip>
              <Button
                variant="contained"
                size="small"
                startIcon={<GenerateIcon />}
                onClick={() => setCreateTupleOpen(true)}
                disabled={
                  !selectedPack.data_profile ||
                  selectedPack.data_profile.columns.length === 0
                }
              >
                Add Portlet
              </Button>
              <Tooltip title="Create a portlet by manually typing every field (no AI)">
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<CodeIcon />}
                  onClick={() => setAdvancedTupleOpen(true)}
                >
                  Advanced Portlet
                </Button>
              </Tooltip>
            </Stack>
          </Stack>

          {/* Data profile summary */}
          {selectedPack.data_profile &&
          selectedPack.data_profile.columns.length > 0 ? (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Data Profile
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                {selectedPack.data_profile.columns.map((col) => (
                  <Chip
                    key={col.sanitized_name}
                    label={`${col.name} (${col.dtype})`}
                    size="small"
                    variant="outlined"
                  />
                ))}
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1, display: 'block' }}
              >
                {selectedPack.data_profile.row_count.toLocaleString()} rows
                &middot; {selectedPack.data_profile.column_count} columns
              </Typography>
            </Box>
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              Upload a CSV file to set the data profile before adding portlets.
              The profile tells the AI about your data columns.
            </Alert>
          )}
        </Paper>

        {tuplesLoading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Dataset list (collapsible) */}
        {selectedPack && (
          <DatasetSpecList packId={selectedPack.pack_id} />
        )}

        {/* Tuples list */}
        {tuples.length === 0 && !tuplesLoading ? (
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: 'divider',
            }}
          >
            <TupleIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No portlets yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Describe what you want each portlet/widget to show in plain
              English, and the AI will generate the SQL + visualization.
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                variant="contained"
                startIcon={<GenerateIcon />}
                onClick={() => setCreateTupleOpen(true)}
                disabled={
                  !selectedPack.data_profile ||
                  selectedPack.data_profile.columns.length === 0
                }
              >
                Create First Portlet
              </Button>
              <Button
                variant="outlined"
                startIcon={<CodeIcon />}
                onClick={() => setAdvancedTupleOpen(true)}
              >
                Create Advanced Portlet
              </Button>
            </Stack>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {tuples.map((tuple) => (
              <Grid item xs={12} sm={6} md={4} key={tuple.tuple_id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{ mb: 1 }}
                    >
                      <Typography variant="subtitle1" fontWeight={600} noWrap>
                        {tuple.name || `Tuple #${tuple.order_index + 1}`}
                      </Typography>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        {generationStatusIcon(tuple.generation_status as GenerationStatus)}
                        <Chip
                          label={tuple.generation_status}
                          size="small"
                          color={
                            tuple.generation_status === 'completed'
                              ? 'success'
                              : tuple.generation_status === 'failed'
                              ? 'error'
                              : 'default'
                          }
                        />
                        {tuple.tuple_type === 'DECLARATIVE' && (
                          <Chip label="DECLARATIVE" size="small" color="secondary" variant="outlined" />
                        )}
                      </Stack>
                    </Stack>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 1,
                      }}
                    >
                      {tuple.description}
                    </Typography>

                    {tuple.question && (
                      <Typography
                        variant="body2"
                        fontStyle="italic"
                        sx={{ mb: 1 }}
                      >
                        Q: {tuple.question}
                      </Typography>
                    )}

                    {tuple.visualization && (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <ChartIcon fontSize="small" color="primary" />
                        <Typography variant="caption">
                          {chartLabel(tuple.visualization.chart_type as CustomChartType)}
                          {tuple.visualization.chart_title &&
                            ` – ${tuple.visualization.chart_title}`}
                        </Typography>
                      </Stack>
                    )}

                    {tuple.tuple_type === 'DECLARATIVE' && tuple.dataset_ref && (
                      <Typography variant="caption" color="text.secondary">
                        Dataset: {tuple.dataset_ref}
                      </Typography>
                    )}

                    {tuple.generation_error && (
                      <Alert severity="error" sx={{ mt: 1, py: 0 }}>
                        <Typography variant="caption">
                          {tuple.generation_error}
                        </Typography>
                      </Alert>
                    )}
                  </CardContent>

                  <CardActions sx={{ px: 2, pb: 2 }}>
                    <Tooltip title="Edit portlet">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => {
                          setDetailTuple(tuple);
                          setEditJson(JSON.stringify(tuple, null, 2));
                          setEditJsonError(null);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Regenerate with AI">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() =>
                          regenerateMutation.mutate(tuple.tuple_id)
                        }
                        disabled={regenerateMutation.isPending}
                      >
                        <RegenerateIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete portlet">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          setTupleToDelete(tuple);
                          setDeleteTupleOpen(true);
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Box sx={{ flexGrow: 1 }} />
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(tuple.updated_at)}
                    </Typography>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    );
  };

  // =======================================================================
  // Execute & Results Tab
  // =======================================================================

  const renderExecuteTab = () => {
    if (!selectedPack) {
      return (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Select a Dashboard Template and add portlets before executing.
          </Typography>
        </Paper>
      );
    }

    const activeTuples = tuples.filter(
      (t) =>
        t.status === 'active' && t.generation_status === 'completed',
    );

    return (
      <Box>
        {/* Execute controls */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Execute &ldquo;{selectedPack.name}&rdquo;
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Upload a CSV file and run all {activeTuples.length} active
            portlet(s) against it. Each portlet generates a widget with query
            results and visualizations.
          </Typography>

          <input
            ref={csvFileRef}
            type="file"
            accept=".csv"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleExecute(f);
              e.target.value = '';
            }}
          />

          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<RunIcon />}
              size="large"
              disabled={
                activeTuples.length === 0 || executeMutation.isPending
              }
              onClick={() => csvFileRef.current?.click()}
            >
              {executeMutation.isPending
                ? 'Executing…'
                : 'Upload CSV & Execute'}
            </Button>
            {executionResults.length > 0 && (
              <Button variant="outlined" onClick={clearExecutionResults}>
                Clear Results
              </Button>
            )}
          </Stack>

          {executeMutation.isPending && (
            <LinearProgress sx={{ mt: 2 }} />
          )}
        </Paper>

        {/* Results grid */}
        {executionResults.length > 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Execution Results
            </Typography>
            <Grid container spacing={3}>
              {executionResults.map((result) => (
                <Grid
                  item
                  xs={12}
                  md={6}
                  key={result.tuple_id}
                >
                  <Card
                    sx={{
                      border: result.success
                        ? '1px solid'
                        : '2px solid',
                      borderColor: result.success
                        ? 'divider'
                        : 'error.main',
                    }}
                  >
                    <CardContent>
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ mb: 1 }}
                      >
                        <Typography variant="subtitle1" fontWeight={600}>
                          {result.question || result.tuple_id.slice(0, 8)}
                        </Typography>
                        {result.success ? (
                          <Chip
                            icon={<SuccessIcon />}
                            label="Success"
                            size="small"
                            color="success"
                          />
                        ) : (
                          <Chip
                            icon={<ErrorIcon />}
                            label="Failed"
                            size="small"
                            color="error"
                          />
                        )}
                      </Stack>

                      {result.summary && (
                        <Typography
                          variant="body2"
                          sx={{ mb: 1, fontStyle: 'italic' }}
                        >
                          {result.summary}
                        </Typography>
                      )}

                      {result.error && (
                        <Alert severity="error" sx={{ mb: 1 }}>
                          {result.error}
                        </Alert>
                      )}

                      {result.visualization && (
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                          <Chip
                            icon={<ChartIcon />}
                            label={chartLabel(
                              result.visualization.chart_type as CustomChartType,
                            )}
                            size="small"
                          />
                          {result.success && result.query_result && result.query_result.data.length > 0 && (
                            <Tooltip title="Render HD Chart Image">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleRenderChart(result)}
                                disabled={chartImageLoading === result.tuple_id}
                                sx={{
                                  border: '1px solid',
                                  borderColor: 'primary.main',
                                  borderRadius: 1,
                                  p: 0.5,
                                  '&:hover': {
                                    backgroundColor: 'primary.main',
                                    color: 'primary.contrastText',
                                  },
                                }}
                              >
                                {chartImageLoading === result.tuple_id ? (
                                  <CircularProgress size={18} />
                                ) : (
                                  <RenderChartIcon fontSize="small" />
                                )}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      )}

                      {/* Data table preview */}
                      {result.query_result &&
                        result.query_result.data.length > 0 && (
                          <TableContainer
                            sx={{
                              maxHeight: 240,
                              mt: 1,
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 1,
                            }}
                          >
                            <Table size="small" stickyHeader>
                              <TableHead>
                                <TableRow>
                                  {result.query_result.columns.map(
                                    (col) => (
                                      <TableCell key={col}>{col}</TableCell>
                                    ),
                                  )}
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {result.query_result.data
                                  .slice(0, 10)
                                  .map((row, ri) => (
                                    <TableRow key={ri}>
                                      {result.query_result!.columns.map(
                                        (col) => (
                                          <TableCell key={col}>
                                            {String(
                                              row[col] ?? '',
                                            )}
                                          </TableCell>
                                        ),
                                      )}
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        )}

                      {result.execution_time_ms != null && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mt: 1 }}
                        >
                          Executed in{' '}
                          {result.execution_time_ms.toFixed(0)} ms
                          {result.query_result &&
                            ` · ${result.query_result.row_count} rows`}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Box>
    );
  };

  // =======================================================================
  // Dialogs
  // =======================================================================

  const renderDialogs = () => (
    <>
      {/* Create Pack dialog */}
      <Dialog
        open={createPackOpen}
        onClose={() => setCreatePackOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create Dashboard Template</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Pack Name"
              value={newPackName}
              onChange={(e) => setNewPackName(e.target.value)}
              fullWidth
              required
              autoFocus
            />
            <TextField
              label="Description"
              value={newPackDesc}
              onChange={(e) => setNewPackDesc(e.target.value)}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="Tags (comma-separated)"
              value={newPackTags}
              onChange={(e) => setNewPackTags(e.target.value)}
              fullWidth
              placeholder="e.g. sales, quarterly, finance"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreatePackOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreatePack}
            disabled={!newPackName.trim() || createPackMutation.isPending}
          >
            {createPackMutation.isPending ? 'Creating…' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Tuple dialog */}
      <Dialog
        open={createTupleOpen}
        onClose={() => setCreateTupleOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <GenerateIcon
            sx={{ mr: 1, verticalAlign: 'middle' }}
            color="primary"
          />
          Generate New Portlet
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Describe what you want this portlet to show in plain
            English. The AI will generate the SQL query and visualization
            configuration.
          </Typography>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Portlet Name (optional)"
              value={newTupleName}
              onChange={(e) => setNewTupleName(e.target.value)}
              fullWidth
              placeholder="e.g. Revenue by Region"
            />
            <TextField
              label="Requirement (plain English)"
              value={newTupleDesc}
              onChange={(e) => setNewTupleDesc(e.target.value)}
              fullWidth
              multiline
              rows={4}
              required
              placeholder="e.g. Show me a bar chart of total sales by product category for the top 10 categories"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateTupleOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<GenerateIcon />}
            onClick={handleCreateTuple}
            disabled={!newTupleDesc.trim() || createTupleMutation.isPending}
          >
            {createTupleMutation.isPending ? 'Generating…' : 'Generate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Pack confirmation */}
      <Dialog
        open={deletePackOpen}
        onClose={() => setDeletePackOpen(false)}
      >
        <DialogTitle>Delete Dashboard Template?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete the template{' '}
            <strong>{packToDelete?.name}</strong> and all its portlets. This
            action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeletePackOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDeletePack}
            disabled={deletePackMutation.isPending}
          >
            {deletePackMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Tuple (JSON editor) */}
      <Dialog
        open={!!detailTuple}
        onClose={() => setDetailTuple(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EditIcon color="primary" />
          Edit Portlet
          {detailTuple?.name && (
            <Typography
              component="span"
              variant="subtitle1"
              color="text.secondary"
              sx={{ ml: 1 }}
            >
              — {detailTuple.name}
            </Typography>
          )}
          {detailTuple?.tuple_type && (
            <Chip
              label={detailTuple.tuple_type}
              size="small"
              color={detailTuple.tuple_type === 'DECLARATIVE' ? 'secondary' : 'default'}
              variant="outlined"
              sx={{ ml: 'auto' }}
            />
          )}
        </DialogTitle>
        <DialogContent dividers>
          {detailTuple?.tuple_type === 'DECLARATIVE' && detailTuple?.dataset_ref && (
            <Alert severity="info" sx={{ mb: 2 }}>
              This portlet uses a <strong>DECLARATIVE</strong> dataset
              (ID: <code>{detailTuple.dataset_ref}</code>).
            </Alert>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Edit the JSON below. Server-managed fields (<code>tuple_id</code>,
            <code>pack_id</code>, <code>created_at</code>, <code>updated_at</code>,
            <code>generation_status</code>, <code>tuple_type</code>) are ignored on save.
          </Typography>
          <TextField
            value={editJson}
            onChange={(e) => {
              setEditJson(e.target.value);
              setEditJsonError(null);
            }}
            multiline
            fullWidth
            minRows={18}
            maxRows={30}
            slotProps={{
              input: {
                sx: {
                  fontFamily: 'monospace',
                  fontSize: '0.82rem',
                  bgcolor: 'grey.50',
                },
              },
            }}
            error={!!editJsonError}
          />
          {editJsonError && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {editJsonError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDetailTuple(null)}
            disabled={updateTupleMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveTuple}
            disabled={updateTupleMutation.isPending || !!editJsonError}
          >
            {updateTupleMutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Tuple confirmation */}
      <Dialog
        open={deleteTupleOpen}
        onClose={() => setDeleteTupleOpen(false)}
      >
        <DialogTitle>Delete Portlet?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Delete portlet{' '}
            <strong>
              {tupleToDelete?.name ||
                `#${(tupleToDelete?.order_index ?? 0) + 1}`}
            </strong>
            ? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTupleOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDeleteTuple}
            disabled={deleteTupleMutation.isPending}
          >
            {deleteTupleMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* HD Chart Image Lightbox */}
      <Dialog
        open={chartImageOpen}
        onClose={() => {
          setChartImageOpen(false);
          setChartImageData(null);
        }}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <HDImageIcon color="primary" />
            <Typography variant="h6">
              HD Chart{chartImageData?.chart_type ? ` — ${chartImageData.chart_type}` : ''}
            </Typography>
          </Stack>
          <IconButton
            onClick={() => {
              setChartImageOpen(false);
              setChartImageData(null);
            }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {chartImageData?.success && chartImageData.image_base64 ? (
            <Box sx={{ textAlign: 'center' }}>
              <img
                src={`data:image/${chartImageData.format};base64,${chartImageData.image_base64}`}
                alt={`Chart: ${chartImageData.chart_type}`}
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: 8,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                }}
              />
              <Stack
                direction="row"
                spacing={2}
                justifyContent="center"
                sx={{ mt: 2 }}
              >
                <Chip
                  label={`Engine: ${chartImageData.engine_chart_type}`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`${chartImageData.render_time_ms.toFixed(0)} ms`}
                  size="small"
                  variant="outlined"
                />
                {chartImageData.width && chartImageData.height && (
                  <Chip
                    label={`${chartImageData.width} × ${chartImageData.height} px`}
                    size="small"
                    variant="outlined"
                  />
                )}
                <Chip
                  label={chartImageData.format.toUpperCase()}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Stack>
              {chartImageData.warnings.length > 0 && (
                <Alert severity="warning" sx={{ mt: 2, textAlign: 'left' }}>
                  {chartImageData.warnings.join('; ')}
                </Alert>
              )}
            </Box>
          ) : (
            <Alert severity="error">
              {chartImageData?.error || 'Chart rendering failed.'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          {chartImageData?.success && chartImageData.image_base64 && (
            <Button
              startIcon={<ExportIcon />}
              onClick={() => {
                if (!chartImageData?.image_base64) return;
                const link = document.createElement('a');
                link.href = `data:image/${chartImageData.format};base64,${chartImageData.image_base64}`;
                link.download = `chart_${chartImageData.chart_type}_${Date.now()}.${chartImageData.format}`;
                document.body.appendChild(link);
                link.click();
                link.remove();
              }}
            >
              Download
            </Button>
          )}
          <Button
            onClick={() => {
              setChartImageOpen(false);
              setChartImageData(null);
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Advanced Tuple (wizard) modal */}
      <AdvancedTupleModal
        open={advancedTupleOpen}
        onClose={() => setAdvancedTupleOpen(false)}
        packId={selectedPack?.pack_id || ''}
        packName={selectedPack?.name || ''}
        dataProfile={selectedPack?.data_profile ?? null}
      />
    </>
  );

  // =======================================================================
  // MAIN RENDER
  // =======================================================================

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
      {renderHeader()}
      {renderError()}
      {renderTabs()}

      {activeTab === 'packs' && renderPacksTab()}
      {activeTab === 'tuples' && renderTuplesTab()}
      {activeTab === 'execute' && renderExecuteTab()}

      {renderDialogs()}
    </Box>
  );
};

export default CustomDashboard;
