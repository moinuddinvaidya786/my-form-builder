import React from 'react';
import { IconButton, Paper, Stack, Typography, Chip, Box } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import EditIcon from '@mui/icons-material/Edit';
import { FieldSchema } from '../types/types';

interface Props {
  field: FieldSchema;
  index: number;
  onEdit: (f: FieldSchema) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

const FieldListItem: React.FC<Props> = ({ field, index, onEdit, onDelete, onMoveUp, onMoveDown }) => {
  return (
    <Paper sx={{ p: 2, mb: 1 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="subtitle1">{field.label || field.name} <Chip size="small" label={field.kind} sx={{ ml: 1 }} /></Typography>
          <Typography variant="body2" color="text.secondary">{field.name}</Typography>
          {field.derived ? (
            <Typography variant="caption" color="text.secondary">
              Derived: {field.derived.formula}
            </Typography>
          ) : null}
        </Box>

        <Stack direction="row" spacing={1}>
          <IconButton size="small" title="Edit" onClick={() => onEdit(field)}>
            <EditIcon />
          </IconButton>
          <IconButton size="small" title="Move up" onClick={() => onMoveUp(field.id)}>
            <ArrowUpwardIcon />
          </IconButton>
          <IconButton size="small" title="Move down" onClick={() => onMoveDown(field.id)}>
            <ArrowDownwardIcon />
          </IconButton>
          <IconButton size="small" title="Delete" onClick={() => onDelete(field.id)}>
            <DeleteIcon />
          </IconButton>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default FieldListItem;
