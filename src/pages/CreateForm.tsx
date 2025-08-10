import React, { useState } from 'react';
import { Box, Stack, Paper, Button, TextField, Divider, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import FieldListItem from '../components/FieldListItem';
import FieldEditor from '../components/FieldEditor';
import { formBuilderActions } from '../store/formBuilderSlice';
import type { FieldSchema } from '../types/types';
import { useNavigate } from 'react-router-dom';

// ✅ Safe date formatter to avoid "Invalid Date"
function formatDate(value: any) {
  if (!value) return '';
  const date = new Date(value);
  if (isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString();
}

const CreateForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentForm = useAppSelector((s) => s.formBuilder.currentForm);
  const allSavedForms = useAppSelector((s) => s.formBuilder.savedForms);
  const navigate = useNavigate();

  const [editingField, setEditingField] = useState<FieldSchema | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [promptName, setPromptName] = useState(currentForm.name);

  const handleAddClick = () => {
    setEditingField(null);
    setShowEditor(true);
  };

  const handleEdit = (f: FieldSchema) => {
    setEditingField(f);
    setShowEditor(true);
  };

  const handleSaveField = (f: FieldSchema) => {
    if (currentForm.fields.find((x) => x.id === f.id)) {
      dispatch(formBuilderActions.updateField({ id: f.id, patch: f }));
    } else {
      dispatch(formBuilderActions.addField(f));
    }
    setShowEditor(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this field?')) return;
    dispatch(formBuilderActions.deleteField(id));
  };

  const handleMoveUp = (id: string) => dispatch(formBuilderActions.moveFieldUp(id));
  const handleMoveDown = (id: string) => dispatch(formBuilderActions.moveFieldDown(id));

  const handleSaveForm = () => {
    if (!promptName || !promptName.trim()) {
      alert('Form name is required.');
      return;
    }
    dispatch(formBuilderActions.setFormName(promptName));
    dispatch(formBuilderActions.saveCurrentForm());
    alert('Form saved.');
  };

  const handlePreview = () => {
    navigate('/preview');
  };

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Form Settings</Typography>
          {/* ✅ Added id so label htmlFor matches and no accessibility warning */}
          <TextField
            id="form-name"
            label="Form name"
            value={promptName}
            onChange={(e) => setPromptName(e.target.value)}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button onClick={() => dispatch(formBuilderActions.resetCurrentForm())}>Reset</Button>
            <Button variant="contained" onClick={handleSaveForm}>Save Form</Button>
            <Button variant="outlined" onClick={handlePreview}>Preview</Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Fields</Typography>
          <Button variant="contained" onClick={handleAddClick}>Add Field</Button>
        </Stack>

        <Box sx={{ mt: 2 }}>
          {currentForm.fields.length === 0 ? (
            <Typography color="text.secondary">No fields yet. Add one.</Typography>
          ) : (
            currentForm.fields.map((f, idx) => (
              <FieldListItem
                key={f.id}
                index={idx}
                field={f}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
              />
            ))
          )}
        </Box>
      </Paper>

      {showEditor && (
        <Paper sx={{ p: 2 }}>
          <FieldEditor
            allFields={currentForm.fields}
            initial={editingField}
            onCancel={() => setShowEditor(false)}
            onSave={(f) => handleSaveField(f)}
          />
        </Paper>
      )}

      <Divider />
      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle2">Saved forms</Typography>
        {allSavedForms.length === 0 ? (
          <Typography color="text.secondary">No saved forms yet.</Typography>
        ) : (
          <Stack spacing={1}>
            {allSavedForms.map((sf) => (
              <Paper key={sf.id} sx={{ p: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <div>
                    <Typography>{sf.name}</Typography>
                    {/* ✅ Using safe date formatter */}
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(sf.createdAt)}
                    </Typography>
                  </div>
                  <Stack direction="row" spacing={1}>
                    <Button onClick={() => { dispatch(formBuilderActions.loadFormById(sf.id)); }}>Load</Button>
                    <Button onClick={() => { dispatch(formBuilderActions.deleteSavedForm(sf.id)); }}>Delete</Button>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
};

export default CreateForm;
