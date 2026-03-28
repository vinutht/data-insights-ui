import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  TextField,
  Button,
  Stack,
  Box,
  Stepper,
  Step,
  StepLabel,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Paper,
  Divider,
  Chip,
} from '@mui/material';
import {
  Code as CodeIcon,
  NavigateNext as NextIcon,
  NavigateBefore as BackIcon,
} from '@mui/icons-material';
import { useCreateAdvancedTuple, useCreateDataset, useDatasetsByPack } from '@/hooks/useAdvancedTuples';
import { useCustomDashboardStore } from '@/store/customDashboardStore';
import { DatasetSpecEditor, type DatasetEditorState } from './DatasetSpecEditor';
import { validateSqlSafety, buildCreateDatasetRequest } from './shared';
import type {
  TupleType,
  CustomChartType,
  PackDataProfile,
  TupleVisualizationConfig,
  CreateAdvancedTupleRequest,
} from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STEPS = ['Basic Info', 'Data Source', 'Visualization', 'Review & Submit'];

const CHART_TYPES: CustomChartType[] = [
  'bar',
  'horizontal_bar',
  'horizontal_stacked_bar',
  'line',
  'scatter',
  'pie',
  'histogram',
  'box',
  'heatmap',
  'kpi_card',
  'markdown_card',
];

const CHART_TYPE_LABELS: Record<CustomChartType, string> = {
  bar: 'Bar',
  horizontal_bar: 'Horizontal Bar',
  horizontal_stacked_bar: 'Horizontal Stacked Bar',
  line: 'Line',
  scatter: 'Scatter',
  pie: 'Pie',
  histogram: 'Histogram',
  box: 'Box',
  heatmap: 'Heatmap',
  kpi_card: 'KPI Card',
  markdown_card: 'Markdown Card',
};

// ---------------------------------------------------------------------------
// Wizard State
// ---------------------------------------------------------------------------

interface WizardState {
  tupleType: TupleType;
  name: string;
  description: string;
  question: string;
  orderIndex: number;
  // SQL fields
  sqlQuery: string;
  summarySql: string;
  summaryTemplate: string;
  // Declarative fields
  datasetRef: string;
  // Visualization
  chartType: CustomChartType | '';
  chartTitle: string;
  xAxisColumn: string;
  yAxisColumn: string;
  xAxisTitle: string;
  yAxisTitle: string;
  colorColumn: string;
  sizeColumn: string;
  vizTemplate: string;
}

const initialWizard: WizardState = {
  tupleType: 'SQL',
  name: '',
  description: '',
  question: '',
  orderIndex: 0,
  sqlQuery: '',
  summarySql: '',
  summaryTemplate: '',
  datasetRef: '',
  chartType: '',
  chartTitle: '',
  xAxisColumn: '',
  yAxisColumn: '',
  xAxisTitle: '',
  yAxisTitle: '',
  colorColumn: '',
  sizeColumn: '',
  vizTemplate: '',
};

// ---------------------------------------------------------------------------
// Per-step validation
// ---------------------------------------------------------------------------

function validateStep1(s: WizardState): string[] {
  const errs: string[] = [];
  if (!s.description.trim()) errs.push('Description is required');
  if (!s.question.trim()) errs.push('Question is required');
  return errs;
}

function validateStep2(s: WizardState): string[] {
  const errs: string[] = [];
  if (s.tupleType === 'SQL') {
    if (!s.sqlQuery.trim()) errs.push('SQL query is required');
    const sqlErr = validateSqlSafety(s.sqlQuery);
    if (sqlErr) errs.push(sqlErr);
    if (s.summarySql) {
      const summErr = validateSqlSafety(s.summarySql);
      if (summErr) errs.push(summErr);
    }
  } else {
    if (!s.datasetRef) errs.push('Select or create a dataset');
  }
  return errs;
}

function validateStep3(s: WizardState): string[] {
  const errs: string[] = [];
  if (!s.chartType) errs.push('Chart type is required');
  if (!s.chartTitle.trim()) errs.push('Chart title is required');
  return errs;
}

function validateAll(s: WizardState): string[] {
  return [...validateStep1(s), ...validateStep2(s), ...validateStep3(s)];
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AdvancedTupleModalProps {
  open: boolean;
  onClose: () => void;
  packId: string;
  packName: string;
  dataProfile?: PackDataProfile | null;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const AdvancedTupleModal: React.FC<AdvancedTupleModalProps> = ({
  open,
  onClose,
  packId,
  packName,
  dataProfile,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [ws, setWs] = useState<WizardState>(initialWizard);
  const [showDatasetEditor, setShowDatasetEditor] = useState(false);

  const { datasets } = useCustomDashboardStore();
  useDatasetsByPack(packId, undefined, open && !!packId);

  const createTupleMutation = useCreateAdvancedTuple();
  const createDatasetMutation = useCreateDataset();

  // ---- field updater shortcut ----
  const upd = <K extends keyof WizardState>(field: K, value: WizardState[K]) =>
    setWs((s) => ({ ...s, [field]: value }));

  // ---- step validation ----
  const stepErrors = useMemo(() => {
    switch (activeStep) {
      case 0: return validateStep1(ws);
      case 1: return validateStep2(ws);
      case 2: return validateStep3(ws);
      case 3: return validateAll(ws);
      default: return [];
    }
  }, [ws, activeStep]);

  const canNext = stepErrors.length === 0;

  // ---- navigation ----
  const handleNext = () => setActiveStep((s) => Math.min(s + 1, STEPS.length - 1));
  const handleBack = () => setActiveStep((s) => Math.max(s - 1, 0));

  const handleClose = () => {
    setWs(initialWizard);
    setActiveStep(0);
    setShowDatasetEditor(false);
    onClose();
  };

  // ---- Build request payload ----
  const buildRequest = (): CreateAdvancedTupleRequest => {
    const viz: TupleVisualizationConfig = {
      chart_type: ws.chartType as CustomChartType,
      chart_title: ws.chartTitle,
      x_axis_column: ws.xAxisColumn || null,
      y_axis_column: ws.yAxisColumn || null,
      x_axis_title: ws.xAxisTitle || null,
      y_axis_title: ws.yAxisTitle || null,
      color_column: ws.colorColumn || null,
      size_column: ws.sizeColumn || null,
      template: ws.vizTemplate || null,
    };

    return {
      pack_id: packId,
      tuple_type: ws.tupleType,
      name: ws.name || null,
      description: ws.description,
      question: ws.question,
      order_index: ws.orderIndex,
      sql_query: ws.tupleType === 'SQL' ? ws.sqlQuery : null,
      summary_sql: ws.summarySql || null,
      summary_template: ws.summaryTemplate || null,
      dataset_ref: ws.tupleType === 'DECLARATIVE' ? ws.datasetRef : null,
      visualization: viz,
    };
  };

  // ---- Submit ----
  const handleSubmit = () => {
    const allErrs = validateAll(ws);
    if (allErrs.length > 0) return;

    createTupleMutation.mutate(buildRequest(), {
      onSuccess: () => handleClose(),
    });
  };

  // ---- Inline dataset creation ----
  const handleCreateDatasetInline = (editorState: DatasetEditorState) => {
    const request = buildCreateDatasetRequest(packId, editorState);

    createDatasetMutation.mutate(request, {
      onSuccess: (response) => {
        if (response.success) {
          upd('datasetRef', response.data.dataset_id);
          setShowDatasetEditor(false);
        }
      },
    });
  };

  // ================================================================
  // Step renderers
  // ================================================================

  const renderStep1 = () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
          Tuple Type
        </Typography>
        <RadioGroup
          row
          value={ws.tupleType}
          onChange={(e) => upd('tupleType', e.target.value as TupleType)}
        >
          <FormControlLabel
            value="SQL"
            control={<Radio />}
            label={
              <Stack>
                <Typography variant="body2" fontWeight={500}>SQL</Typography>
                <Typography variant="caption" color="text.secondary">
                  Single DuckDB query produces the result set
                </Typography>
              </Stack>
            }
          />
          <FormControlLabel
            value="DECLARATIVE"
            control={<Radio />}
            label={
              <Stack>
                <Typography variant="body2" fontWeight={500}>DECLARATIVE</Typography>
                <Typography variant="caption" color="text.secondary">
                  References a dataset spec (row-by-row composition)
                </Typography>
              </Stack>
            }
          />
        </RadioGroup>
      </Box>

      <TextField
        label="Portlet Name (optional)"
        value={ws.name}
        onChange={(e) => upd('name', e.target.value)}
        fullWidth
        size="small"
        placeholder="e.g. Subscriptions by Type"
      />

      <TextField
        label="Description"
        value={ws.description}
        onChange={(e) => upd('description', e.target.value)}
        fullWidth
        required
        size="small"
        multiline
        rows={2}
        placeholder="e.g. Shows subscription distribution across types"
        error={!ws.description.trim() && ws.description !== ''}
        helperText="What insight does this portlet provide?"
      />

      <TextField
        label="Question"
        value={ws.question}
        onChange={(e) => upd('question', e.target.value)}
        fullWidth
        required
        size="small"
        multiline
        rows={2}
        placeholder="e.g. How many subscriptions exist per Subscription Type?"
        error={!ws.question.trim() && ws.question !== ''}
        helperText="What analytical question does this portlet answer?"
      />

      <TextField
        label="Order Index"
        type="number"
        value={ws.orderIndex}
        onChange={(e) => upd('orderIndex', parseInt(e.target.value, 10) || 0)}
        size="small"
        sx={{ maxWidth: 150 }}
        helperText="Display order within the pack"
      />
    </Stack>
  );

  const renderStep2SQL = () => (
    <Stack spacing={3}>
      <Box>
        <TextField
          label="SQL Query"
          value={ws.sqlQuery}
          onChange={(e) => upd('sqlQuery', e.target.value)}
          fullWidth
          required
          multiline
          rows={6}
          size="small"
          placeholder={'SELECT Subscription_Type,\n       COUNT(*) AS subscription_count\nFROM data_table\nGROUP BY Subscription_Type\nORDER BY subscription_count DESC'}
          error={!!ws.sqlQuery && !!validateSqlSafety(ws.sqlQuery)}
          slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: '0.85rem' } } }}
        />
        <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
          <Alert severity="info" sx={{ py: 0, flex: 1 }} icon={false}>
            <Typography variant="caption">
              Use <code>data_table</code> as the table name placeholder. The
              engine replaces it with the actual table at execution time.
            </Typography>
          </Alert>
        </Stack>
        {ws.sqlQuery && validateSqlSafety(ws.sqlQuery) && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {validateSqlSafety(ws.sqlQuery)}
          </Alert>
        )}
      </Box>

      <TextField
        label="Summary SQL (optional)"
        value={ws.summarySql}
        onChange={(e) => upd('summarySql', e.target.value)}
        fullWidth
        multiline
        rows={3}
        size="small"
        placeholder="SELECT COUNT(*) AS total FROM data_table"
        slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: '0.85rem' } } }}
        error={!!ws.summarySql && !!validateSqlSafety(ws.summarySql)}
      />

      <TextField
        label="Summary Template (optional)"
        value={ws.summaryTemplate}
        onChange={(e) => upd('summaryTemplate', e.target.value)}
        fullWidth
        size="small"
        placeholder="Total records: {total}"
        helperText="Use {column_name} placeholders from the summary SQL result."
      />
    </Stack>
  );

  const renderStep2Declarative = () => (
    <Stack spacing={3}>
      {!showDatasetEditor ? (
        <>
          <FormControl fullWidth size="small">
            <InputLabel>Select Existing Dataset</InputLabel>
            <Select
              value={ws.datasetRef}
              label="Select Existing Dataset"
              onChange={(e) => upd('datasetRef', e.target.value)}
            >
              <MenuItem value="">
                <em>None selected</em>
              </MenuItem>
              {datasets.map((ds) => (
                <MenuItem key={ds.dataset_id} value={ds.dataset_id}>
                  {ds.name} — {ds.steps?.[0]?.rows?.length ?? 0} rows,{' '}
                  {ds.steps?.[0]?.schema?.length ?? 0} columns
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {datasets.length === 0 && (
            <Alert severity="info">
              No datasets found in this pack. Create one below.
            </Alert>
          )}

          <Divider>
            <Typography variant="caption" color="text.secondary">
              or
            </Typography>
          </Divider>

          <Button
            variant="outlined"
            onClick={() => setShowDatasetEditor(true)}
          >
            + Create New Dataset
          </Button>

          <TextField
            label="Summary Template (optional)"
            value={ws.summaryTemplate}
            onChange={(e) => upd('summaryTemplate', e.target.value)}
            fullWidth
            size="small"
            placeholder="e.g. {metric}: {value}"
          />
        </>
      ) : (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
            Create New Dataset
          </Typography>
          <DatasetSpecEditor
            onSave={handleCreateDatasetInline}
            onCancel={() => setShowDatasetEditor(false)}
            saving={createDatasetMutation.isPending}
            saveLabel="Create & Select"
          />
        </Paper>
      )}
    </Stack>
  );

  const renderStep3 = () => (
    <Stack spacing={3}>
      <FormControl fullWidth size="small" required>
        <InputLabel>Chart Type</InputLabel>
        <Select
          value={ws.chartType}
          label="Chart Type"
          onChange={(e) => upd('chartType', e.target.value as CustomChartType)}
        >
          {CHART_TYPES.map((ct) => (
            <MenuItem key={ct} value={ct}>
              {CHART_TYPE_LABELS[ct]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        label="Chart Title"
        value={ws.chartTitle}
        onChange={(e) => upd('chartTitle', e.target.value)}
        fullWidth
        required
        size="small"
        placeholder="e.g. Subscriptions by Type"
        error={!ws.chartTitle.trim() && ws.chartTitle !== ''}
      />

      <Stack direction="row" spacing={2}>
        <TextField
          label="X-Axis Column"
          value={ws.xAxisColumn}
          onChange={(e) => upd('xAxisColumn', e.target.value)}
          fullWidth
          size="small"
          placeholder="Column name for X axis"
        />
        <TextField
          label="Y-Axis Column"
          value={ws.yAxisColumn}
          onChange={(e) => upd('yAxisColumn', e.target.value)}
          fullWidth
          size="small"
          placeholder="Column name for Y axis"
        />
      </Stack>

      <Stack direction="row" spacing={2}>
        <TextField
          label="X-Axis Title (optional)"
          value={ws.xAxisTitle}
          onChange={(e) => upd('xAxisTitle', e.target.value)}
          fullWidth
          size="small"
        />
        <TextField
          label="Y-Axis Title (optional)"
          value={ws.yAxisTitle}
          onChange={(e) => upd('yAxisTitle', e.target.value)}
          fullWidth
          size="small"
        />
      </Stack>

      <Stack direction="row" spacing={2}>
        <TextField
          label="Color Column (optional)"
          value={ws.colorColumn}
          onChange={(e) => upd('colorColumn', e.target.value)}
          fullWidth
          size="small"
          placeholder="Column for color encoding"
        />
        <TextField
          label="Size Column (optional)"
          value={ws.sizeColumn}
          onChange={(e) => upd('sizeColumn', e.target.value)}
          fullWidth
          size="small"
          placeholder="Column for size encoding"
        />
      </Stack>

      <TextField
        label="Template (optional)"
        value={ws.vizTemplate}
        onChange={(e) => upd('vizTemplate', e.target.value)}
        fullWidth
        size="small"
        multiline
        rows={4}
        placeholder={`Used for kpi_card and markdown_card.\nE.g.: ## {{title}}\n**Value:** {{value}}`}
        helperText="Jinja2 / Markdown template rendered by the chart engine. Available for kpi_card and markdown_card chart types."
        slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: '0.82rem' } } }}
      />

      {/* Show data profile columns as a reference */}
      {dataProfile && dataProfile.columns.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Available columns from data profile:
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            {dataProfile.columns.map((col) => (
              <Chip
                key={col.sanitized_name}
                label={`${col.name} (${col.dtype})`}
                size="small"
                variant="outlined"
              />
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );

  const renderStep4 = () => {
    const allErrs = validateAll(ws);
    const payload = buildRequest();

    return (
      <Stack spacing={3}>
        {allErrs.length > 0 && (
          <Alert severity="error">
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              {allErrs.length} validation issue{allErrs.length > 1 ? 's' : ''}:
            </Typography>
            {allErrs.map((err, i) => (
              <Typography key={i} variant="caption" display="block">
                • {err}
              </Typography>
            ))}
          </Alert>
        )}

        {/* Summary table */}
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            Summary
          </Typography>
          <Stack spacing={0.5}>
            <SummaryRow label="Tuple Type" value={ws.tupleType} />
            {ws.name && <SummaryRow label="Name" value={ws.name} />}
            <SummaryRow label="Description" value={ws.description} />
            <SummaryRow label="Question" value={ws.question} />
            {ws.tupleType === 'SQL' && (
              <SummaryRow
                label="SQL Query"
                value={ws.sqlQuery.length > 80 ? ws.sqlQuery.slice(0, 80) + '…' : ws.sqlQuery}
                mono
              />
            )}
            {ws.tupleType === 'DECLARATIVE' && (
              <SummaryRow label="Dataset Ref" value={ws.datasetRef} mono />
            )}
            <SummaryRow label="Chart Type" value={ws.chartType} />
            <SummaryRow label="Chart Title" value={ws.chartTitle} />
            {ws.xAxisColumn && <SummaryRow label="X-Axis" value={ws.xAxisColumn} />}
            {ws.yAxisColumn && <SummaryRow label="Y-Axis" value={ws.yAxisColumn} />}
          </Stack>
        </Paper>

        {/* JSON preview */}
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            Raw JSON Preview
          </Typography>
          <Box
            component="pre"
            sx={{
              p: 1.5,
              borderRadius: 1,
              bgcolor: 'grey.50',
              overflow: 'auto',
              maxHeight: 300,
              fontSize: '0.78rem',
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              m: 0,
            }}
          >
            {JSON.stringify(payload, null, 2)}
          </Box>
        </Paper>
      </Stack>
    );
  };

  // ================================================================
  // Main render
  // ================================================================

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { minHeight: '60vh' } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CodeIcon color="primary" />
        <Typography variant="h6" component="span">
          Advanced Portlet — Manual Creation
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
          Pack: {packName}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 && renderStep1()}
        {activeStep === 1 && (ws.tupleType === 'SQL' ? renderStep2SQL() : renderStep2Declarative())}
        {activeStep === 2 && renderStep3()}
        {activeStep === 3 && renderStep4()}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        {activeStep > 0 && (
          <Button
            startIcon={<BackIcon />}
            onClick={handleBack}
            disabled={createTupleMutation.isPending}
          >
            Back
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        <Button onClick={handleClose} disabled={createTupleMutation.isPending}>
          Cancel
        </Button>
        {activeStep < STEPS.length - 1 ? (
          <Button
            variant="contained"
            endIcon={<NextIcon />}
            onClick={handleNext}
            disabled={!canNext}
          >
            Next
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={validateAll(ws).length > 0 || createTupleMutation.isPending}
          >
            {createTupleMutation.isPending ? 'Creating…' : 'Create Tuple'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SummaryRow: React.FC<{ label: string; value: string; mono?: boolean }> = ({
  label,
  value,
  mono,
}) => (
  <Stack direction="row" spacing={2} alignItems="flex-start">
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ minWidth: 100, fontWeight: 500 }}
    >
      {label}:
    </Typography>
    <Typography
      variant="body2"
      sx={mono ? { fontFamily: 'monospace', fontSize: '0.82rem' } : {}}
    >
      {value || '—'}
    </Typography>
  </Stack>
);

export default AdvancedTupleModal;
