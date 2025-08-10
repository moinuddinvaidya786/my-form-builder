import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FieldSchema, FormSchema } from '../types/types';
import { v4 as uuidv4 } from 'uuid';

interface FormBuilderState {
  currentForm: FormSchema;
  savedForms: FormSchema[];
}

const initialState: FormBuilderState = {
  currentForm: {
    id: uuidv4(),
    name: '',
    fields: [],
    createdAt: new Date().toISOString(), // ✅ Proper ISO format
  },
  savedForms: [],
};

const formBuilderSlice = createSlice({
  name: 'formBuilder',
  initialState,
  reducers: {
    setFormName(state, action: PayloadAction<string>) {
      state.currentForm.name = action.payload;
    },

    addField(state, action: PayloadAction<FieldSchema>) {
      const fieldWithId = { ...action.payload, id: uuidv4() };
      state.currentForm.fields.push(fieldWithId);
    },

    updateField(state, action: PayloadAction<{ id: string; patch: FieldSchema }>) {
      const idx = state.currentForm.fields.findIndex(f => f.id === action.payload.id);
      if (idx >= 0) {
        state.currentForm.fields[idx] = action.payload.patch;
      }
    },

    deleteField(state, action: PayloadAction<string>) {
      state.currentForm.fields = state.currentForm.fields.filter(f => f.id !== action.payload);
    },

    loadAllSavedForms(state) {
      try {
        const saved = localStorage.getItem('savedForms');
        if (saved) {
          state.savedForms = JSON.parse(saved);
        }
      } catch (e) {
        console.error('Failed to load saved forms', e);
      }
    },

    moveFieldUp(state, action: PayloadAction<string>) {
      const idx = state.currentForm.fields.findIndex(f => f.id === action.payload);
      if (idx > 0) {
        [state.currentForm.fields[idx - 1], state.currentForm.fields[idx]] =
          [state.currentForm.fields[idx], state.currentForm.fields[idx - 1]];
      }
    },

    moveFieldDown(state, action: PayloadAction<string>) {
      const idx = state.currentForm.fields.findIndex(f => f.id === action.payload);
      if (idx >= 0 && idx < state.currentForm.fields.length - 1) {
        [state.currentForm.fields[idx + 1], state.currentForm.fields[idx]] =
          [state.currentForm.fields[idx], state.currentForm.fields[idx + 1]];
      }
    },

    resetCurrentForm(state) {
      state.currentForm = {
        id: uuidv4(),
        name: '',
        fields: [],
        createdAt: new Date().toISOString(), // ✅ Fixed here too
      };
    },

    saveCurrentForm(state, action: PayloadAction<{ asNew?: boolean } | undefined>) {
      const asNew = action.payload?.asNew ?? false;
      const formToSave = { ...state.currentForm };

      if (asNew || !state.savedForms.some(f => f.id === formToSave.id)) {
        formToSave.id = uuidv4();
        formToSave.createdAt = new Date().toISOString(); // ✅ Always ISO
        state.savedForms.push(formToSave);
      } else {
        const idx = state.savedForms.findIndex(f => f.id === formToSave.id);
        if (idx >= 0) {
          state.savedForms[idx] = formToSave;
        }
      }

      // Persist to localStorage
      localStorage.setItem('savedForms', JSON.stringify(state.savedForms));
    },

    loadFormById(state, action: PayloadAction<string>) {
      const form = state.savedForms.find(f => f.id === action.payload);
      if (form) {
        state.currentForm = { ...form };
      }
    },

    deleteSavedForm(state, action: PayloadAction<string>) {
      state.savedForms = state.savedForms.filter(f => f.id !== action.payload);
      localStorage.setItem('savedForms', JSON.stringify(state.savedForms));
    },
  },
});

export const formBuilderActions = formBuilderSlice.actions;
export default formBuilderSlice.reducer;
