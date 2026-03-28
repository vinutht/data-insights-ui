import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Alert,
  CircularProgress,
  Collapse,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Storage as DatasetIcon,
} from '@mui/icons-material';
import { useCustomDashboardStore } from '@/store/customDashboardStore';
import { useDatasetsByPack, useCreateDataset, useDeleteDataset } from '@/hooks/useAdvancedTuples';
import { DatasetSpecEditor, type DatasetEditorState } from './DatasetSpecEditor';
import { buildCreateDatasetRequest } from './shared';
import type { DatasetSpec } from '@/types/customDashboard';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface DatasetSpecListProps {
  packId: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const DatasetSpecList: React.FC<DatasetSpecListProps> = ({ packId }) => {
  const { datasets } = useCustomDashboardStore();
  const { isLoading } = useDatasetsByPack(packId, undefined, !!packId);
  const createDatasetMutation = useCreateDataset();
  const deleteDatasetMutation = useDeleteDataset();

  const [expanded, setExpanded] = useState(true);
  const [creatingDataset, setCreatingDataset] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DatasetSpec | null>(null);

  // ---- Create handler ----
  const handleCreateDataset = (editorState: DatasetEditorState) => {
    const request = buildCreateDatasetRequest(packId, editorState);

    createDatasetMutation.mutate(request, {
      onSuccess: () => setCreatingDataset(false),
    });
  };

  // ---- Delete handler ----
  const handleConfirmDelete = (force: boolean) => {
    if (!deleteTarget) return;
    deleteDatasetMutation.mutate(
      { datasetId: deleteTarget.dataset_id, force },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  // ---- Render ----
  return (
    <Paper variant="outlined" sx={{ mb: 3 }}>
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5 }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <DatasetIcon fontSize="small" color="action" />
          <Typography variant="subtitle2" fontWeight={600}>
            Datasets in this Template
          </Typography>
          <Chip label={datasets.length} size="small" variant="outlined" />
          <IconButton size="small" onClick={() => setExpanded((v) => !v)}>
            {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </IconButton>
        </Stack>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={() => setCreatingDataset(true)}
        >
          Create Dataset
        </Button>
      </Stack>

      <Collapse in={expanded}>
        <Box sx={{ px: 2, pb: 2 }}>
          {isLoading && (
            <Stack alignItems="center" sx={{ py: 3 }}>
              <CircularProgress size={24} />
            </Stack>
          )}

          {!isLoading && datasets.length === 0 && !creatingDataset && (
            <Alert severity="info" sx={{ mt: 1 }}>
              No datasets yet. Datasets define the data shape for DECLARATIVE
              portlets — each dataset has a schema (columns) and rows (each with
              its own SQL query).
            </Alert>
          )}

          {!isLoading && datasets.length > 0 && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell align="center">Rows</TableCell>
                    <TableCell align="center">Columns</TableCell>
                    <TableCell align="center">Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {datasets.map((ds) => {
                    const firstStep = ds.steps?.[0];
                    const rowCount = firstStep?.rows?.length ?? 0;
                    const colCount = firstStep?.schema?.length ?? 0;
                    return (
                      <TableRow key={ds.dataset_id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {ds.name}
                          </Typography>
                          {ds.description && (
                            <Typography variant="caption" color="text.secondary">
                              {ds.description}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">{rowCount}</TableCell>
                        <TableCell align="center">{colCount}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={ds.status}
                            size="small"
                            color={ds.status === 'active' ? 'success' : 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Delete dataset">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget(ds)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Inline dataset creation form */}
          {creatingDataset && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 2 }}>
                Create New Dataset
              </Typography>
              <DatasetSpecEditor
                onSave={handleCreateDataset}
                onCancel={() => setCreatingDataset(false)}
                saving={createDatasetMutation.isPending}
                saveLabel="Create Dataset"
              />
            </Paper>
          )}
        </Box>
      </Collapse>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
      >
        <DialogTitle>Delete Dataset?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Delete dataset <strong>{deleteTarget?.name}</strong>? If active
            portlets reference this dataset, they will be archived.
          </DialogContentText>
          {deleteDatasetMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {(deleteDatasetMutation.error as any)?.message ||
                'Failed to delete dataset. It may be referenced by active portlets. Try force-delete.'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={deleteDatasetMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            color="warning"
            onClick={() => handleConfirmDelete(true)}
            disabled={deleteDatasetMutation.isPending}
          >
            {deleteDatasetMutation.isPending ? 'Deleting…' : 'Force Delete'}
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => handleConfirmDelete(false)}
            disabled={deleteDatasetMutation.isPending}
          >
            {deleteDatasetMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default DatasetSpecList;
