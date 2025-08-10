import React, { useEffect, useState } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Button,
  Stack,
  Switch,
  FormControlLabel,
  Typography
} from '@mui/material';
import type { FieldSchema, FieldKind } from '../types/types';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  allFields: FieldSchema[];
  initial?: FieldSchema | null;
  onCancel: () => void;
  onSave: (field: FieldSchema) => void;
}

const createEmptyField = (): FieldSchema => ({
  id: uuidv4(),
  kind: 'text',
  name: 'field_' + Math.random().toString(36).slice(2, 8),
  label: 'Untitled',
  required: false,
  defaultValue: '',
  options: [],
  validation: {},
  derived: null
});

const FieldEditor: React.FC<Props> = ({ allFields, initial, onCancel, onSave }) => {
  const [field, setField] = useState<FieldSchema>(initial ? { ...initial } : createEmptyField());
  const [optionInput, setOptionInput] = useState('');

  // Generate a stable valid prefix ID on mount for accessibility attributes
  const [idPrefix] = useState(() => 'field-' + Math.random().toString(36).slice(2, 8));

  const labelId = `${idPrefix}-label`;
  const nameId = `${idPrefix}-name`;
  const typeId = `${idPrefix}-type`;
  const defaultValueId = `${idPrefix}-default-value`;
  const minLengthId = `${idPrefix}-min-length`;
  const maxLengthId = `${idPrefix}-max-length`;
  const optionInputId = `${idPrefix}-option-input`;
  const derivedParentsId = `${idPrefix}-derived-parents`;
  const derivedFormulaId = `${idPrefix}-derived-formula`;

  useEffect(() => {
    const exists = allFields.find((f) => f.name === field.name && f.id !== field.id);
    if (exists) {
      setField((s) => ({
        ...s,
        name: s.name + '_' + Math.random().toString(36).slice(2, 4)
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setProp = <K extends keyof FieldSchema>(k: K, v: FieldSchema[K]) => {
    setField((s) => ({ ...s, [k]: v }));
  };

  const toggleRequired = () => setProp('required', !field.required);

  const addOption = () => {
    if (!optionInput.trim()) return;
    setProp('options', [...(field.options || []), optionInput.trim()]);
    setOptionInput('');
  };

  const removeOptionAt = (idx: number) => {
    const opts = [...(field.options || [])];
    opts.splice(idx, 1);
    setProp('options', opts);
  };

  const onSaveClick = () => {
    if (!field.name || !field.label) {
      alert('Please provide name and label for the field.');
      return;
    }
    onSave(field);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant="h6">{initial ? 'Edit Field' : 'Add Field'}</Typography>

        <TextField
          id={labelId}
          label="Field Label"
          value={field.label}
          onChange={(e) => setProp('label', e.target.value)}
          aria-describedby={`${labelId}-helper-text`}
        />

        <TextField
          id={nameId}
          label="Field Name (unique key)"
          value={field.name}
          onChange={(e) => setProp('name', e.target.value.replace(/\s+/g, '_'))}
          helperText="Used as form key. No spaces."
        />

        <TextField
          id={typeId}
          select
          label="Field Type"
          value={field.kind}
          onChange={(e) => setProp('kind', e.target.value as FieldKind)}
        >
          <MenuItem value="text">Text</MenuItem>
          <MenuItem value="number">Number</MenuItem>
          <MenuItem value="textarea">Textarea</MenuItem>
          <MenuItem value="select">Select</MenuItem>
          <MenuItem value="radio">Radio</MenuItem>
          <MenuItem value="checkbox">Checkbox</MenuItem>
          <MenuItem value="date">Date</MenuItem>
          <MenuItem value="derived">Derived</MenuItem>
        </TextField>

        <FormControlLabel
          control={<Switch checked={!!field.required} onChange={toggleRequired} />}
          label="Required"
        />

        <TextField
          id={defaultValueId}
          label="Default Value"
          value={field.defaultValue ?? ''}
          onChange={(e) => setProp('defaultValue', e.target.value)}
        />

        {(field.kind === 'select' || field.kind === 'radio' || field.kind === 'checkbox') && (
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                id={optionInputId}
                size="small"
                value={optionInput}
                onChange={(e) => setOptionInput(e.target.value)}
                label="Add option"
              />
              <Button onClick={addOption}>Add</Button>
            </Stack>
            <Stack spacing={1} sx={{ mt: 1 }}>
              {(field.options || []).map((o, i) => (
                <Stack
                  direction="row"
                  key={o + i}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <span>{o}</span>
                  <Button size="small" onClick={() => removeOptionAt(i)}>
                    Remove
                  </Button>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}

        <Box>
          <Typography variant="subtitle2">Validation</Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <FormControlLabel
              control={
                <Switch
                  checked={!!field.validation?.notEmpty}
                  onChange={(e) =>
                    setProp('validation', {
                      ...(field.validation || {}),
                      notEmpty: e.target.checked
                    })
                  }
                />
              }
              label="Not empty"
            />
            <TextField
              id={minLengthId}
              label="Min length"
              size="small"
              type="number"
              value={field.validation?.minLength ?? ''}
              onChange={(e) =>
                setProp('validation', {
                  ...(field.validation || {}),
                  minLength: e.target.value ? Number(e.target.value) : null
                })
              }
            />
            <TextField
              id={maxLengthId}
              label="Max length"
              size="small"
              type="number"
              value={field.validation?.maxLength ?? ''}
              onChange={(e) =>
                setProp('validation', {
                  ...(field.validation || {}),
                  maxLength: e.target.value ? Number(e.target.value) : null
                })
              }
            />
            <FormControlLabel
              control={
                <Switch
                  checked={!!field.validation?.email}
                  onChange={(e) =>
                    setProp('validation', {
                      ...(field.validation || {}),
                      email: e.target.checked
                    })
                  }
                />
              }
              label="Email format"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={!!field.validation?.customPassword}
                  onChange={(e) =>
                    setProp('validation', {
                      ...(field.validation || {}),
                      customPassword: e.target.checked
                    })
                  }
                />
              }
              label="Password rule"
            />
          </Stack>
        </Box>

        {field.kind === 'derived' && (
          <Box>
            <Typography variant="subtitle2">Derived Field Settings</Typography>
            <Typography variant="caption" color="text.secondary">
              Select parent field names and write a formula. Example: yearsBetween(dob) or num(a)+num(b)
            </Typography>

            <TextField
              id={`${idPrefix}-parents-select`}
              select
              label="Parents (select one then press add below)"
              value=""
              onChange={() => {}}
              helperText="Use the buttons below to add parents"
            />

            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {(allFields || [])
                .filter((f) => f.id !== field.id)
                .map((f) => (
                  <Button
                    key={f.id}
                    size="small"
                    onClick={() => {
                      const parents = (field.derived?.parents || []).slice();
                      if (!parents.includes(f.name)) parents.push(f.name);
                      setProp('derived', {
                        ...(field.derived || { parents: [], formula: '' }),
                        parents
                      });
                    }}
                  >
                    {f.name}
                  </Button>
                ))}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
              <TextField
                id={derivedParentsId}
                label="Parents (comma separated)"
                value={(field.derived?.parents || []).join(',')}
                onChange={(e) =>
                  setProp('derived', {
                    ...(field.derived || { parents: [], formula: '' }),
                    parents: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  })
                }
              />
            </Stack>

            <TextField
              id={derivedFormulaId}
              label="Formula"
              value={field.derived?.formula || ''}
              onChange={(e) =>
                setProp('derived', {
                  ...(field.derived || { parents: [], formula: '' }),
                  formula: e.target.value
                })
              }
              helperText="Use helpers: yearsBetween(dateField), num(x), today()"
            />
          </Box>
        )}

        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="contained" onClick={onSaveClick}>
            {initial ? 'Update' : 'Add'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default FieldEditor;
