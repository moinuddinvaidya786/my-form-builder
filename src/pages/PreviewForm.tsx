import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Paper, Stack, Button } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formBuilderActions } from '../store/formBuilderSlice';
import FormRenderer from '../components/FormRenderer';

// Preview page: renders either current unsaved form or a saved form by id
const PreviewForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const savedForms = useAppSelector((s) => s.formBuilder.savedForms);
  const currentForm = useAppSelector((s) => s.formBuilder.currentForm);

  useEffect(() => {
    dispatch(formBuilderActions.loadAllSavedForms());
    if (id) {
      dispatch(formBuilderActions.loadFormById(id));
    }
  }, [dispatch, id]);

  const formToRender = id ? savedForms.find((f) => f.id === id) ?? currentForm : currentForm;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="flex-end">
        <Button onClick={() => navigate('/create')}>Edit (Go to Create)</Button>
      </Stack>
      <Paper sx={{ p: 2 }}>
        <FormRenderer
          schema={formToRender}
          onSubmit={(vals) => {
            alert('Form submitted (demo) — check console for values');
            console.log('Submitted values', vals);
          }}
        />
      </Paper>
    </Stack>
  );
};

export default PreviewForm;
