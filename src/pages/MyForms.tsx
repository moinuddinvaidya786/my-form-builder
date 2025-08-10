import React, { useEffect } from 'react';
import { Paper, Stack, Button, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formBuilderActions } from '../store/formBuilderSlice';
import { useNavigate } from 'react-router-dom';

const MyForms: React.FC = () => {
  const dispatch = useAppDispatch();
  const savedForms = useAppSelector((s) => s.formBuilder.savedForms);
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(formBuilderActions.loadAllSavedForms());
  }, [dispatch]);

  return (
    <Stack spacing={2}>
      <Typography variant="h6">My Forms</Typography>
      {savedForms.length === 0 ? (
        <Typography color="text.secondary">No saved forms yet.</Typography>
      ) : (
        savedForms.map((f) => (
          <Paper key={f.id} sx={{ p: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <div>
                <Typography>{f.name}</Typography>
                <Typography variant="caption" color="text.secondary">{new Date(f.createdAt).toLocaleString()}</Typography>
              </div>
              <Stack direction="row" spacing={1}>
                <Button onClick={() => { dispatch(formBuilderActions.loadFormById(f.id)); navigate(`/preview/${f.id}`); }}>Open</Button>
                <Button onClick={() => { dispatch(formBuilderActions.deleteSavedForm(f.id)); }}>Delete</Button>
              </Stack>
            </Stack>
          </Paper>
        ))
      )}
    </Stack>
  );
};

export default MyForms;
