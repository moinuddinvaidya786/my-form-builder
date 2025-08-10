import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  TextField, Button, Stack, MenuItem, FormControlLabel, Checkbox, RadioGroup, FormControl, FormLabel, Radio, Typography
} from '@mui/material';
import type { FormSchema, FieldSchema } from '../types/types';
import { evaluateDerived } from '../utils/evaluateDerived';

// Map ValidationRules to react-hook-form rules
const mapValidation = (f: FieldSchema) => {
  const rules: Record<string, any> = {};
  const v = f.validation || {};
  if (v.notEmpty || f.required) rules.required = 'This field is required';
  if (typeof v.minLength === 'number') rules.minLength = { value: v.minLength, message: `Minimum ${v.minLength} characters` };
  if (typeof v.maxLength === 'number') rules.maxLength = { value: v.maxLength, message: `Maximum ${v.maxLength} characters` };
  if (v.email) rules.pattern = { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' };
  if (v.customPassword) {
    rules.validate = (val: string) => {
      if (!val) return true; // handled by required
      if (val.length < 8) return 'Password must be at least 8 characters';
      if (!/\d/.test(val)) return 'Password must contain a number';
      return true;
    };
  }
  return rules;
};

interface Props {
  schema: FormSchema;
  onSubmit?: (values: Record<string, any>) => void;
}

const FormRenderer: React.FC<Props> = ({ schema, onSubmit }) => {
  const defaultValues: Record<string, any> = {};
  schema.fields.forEach((f) => (defaultValues[f.name] = f.defaultValue ?? ''));

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues });

  // For derived fields: watch parents and recalc
  useEffect(() => {
    // build watch list of all parent names
    const derivedFields = schema.fields.filter((f) => f.kind === 'derived' && f.derived);
    if (derivedFields.length === 0) return;

    // watch returns current values; set up a subscription using react-hook-form's watch
    const subscription = watch((values) => {
      derivedFields.forEach((df) => {
        const val = evaluateDerived(df, values);
        // only set value if different
        setValue(df.name, val);
      });
    });
    return () => subscription.unsubscribe?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema.fields, watch, setValue]);

  return (
    <form onSubmit={handleSubmit((vals) => onSubmit?.(vals))}>
      <Stack spacing={2}>
        <Typography variant="h6">{schema.name}</Typography>

        {schema.fields.map((f) => {
          const rules = mapValidation(f);
          switch (f.kind) {
            case 'text':
            case 'number':
            case 'date':
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  rules={rules}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={f.label}
                      type={f.kind === 'number' ? 'number' : f.kind === 'date' ? 'date' : 'text'}
                      InputLabelProps={f.kind === 'date' ? { shrink: true } : undefined}
                      error={!!errors[f.name]}
                      helperText={errors[f.name]?.message as string || ''}
                    />
                  )}
                />
              );

            case 'textarea':
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  rules={rules}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={f.label}
                      multiline
                      rows={4}
                      error={!!errors[f.name]}
                      helperText={errors[f.name]?.message as string || ''}
                    />
                  )}
                />
              );

            case 'select':
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  rules={rules}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={f.label}
                      select
                      error={!!errors[f.name]}
                      helperText={errors[f.name]?.message as string || ''}
                    >
                      {(f.options || []).map((opt) => (
                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              );

            case 'radio':
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  rules={rules}
                  render={({ field }) => (
                    <FormControl>
                      <FormLabel>{f.label}</FormLabel>
                      <RadioGroup {...field}>
                        {(f.options || []).map((opt) => (
                          <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />
                        ))}
                      </RadioGroup>
                      <Typography color="error" variant="caption">{errors[f.name]?.message as string || ''}</Typography>
                    </FormControl>
                  )}
                />
              );

            case 'checkbox':
              // checkbox can be multiple options -> store array
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  render={({ field }) => {
                    const value: string[] = field.value || [];
                    const toggle = (opt: string) => {
                      const next = value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt];
                      field.onChange(next);
                    };
                    return (
                      <FormControl>
                        <FormLabel>{f.label}</FormLabel>
                        <Stack>
                          {(f.options || []).map((opt) => (
                            <FormControlLabel
                              key={opt}
                              control={<Checkbox checked={value.includes(opt)} onChange={() => toggle(opt)} />}
                              label={opt}
                            />
                          ))}
                        </Stack>
                      </FormControl>
                    );
                  }}
                />
              );

            case 'derived':
              return (
                <Controller
                  key={f.id}
                  name={f.name}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={f.label}
                      InputProps={{ readOnly: true }}
                    />
                  )}
                />
              );

            default:
              return null;
          }
        })}

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button type="submit" variant="contained">Submit</Button>
        </Stack>
      </Stack>
    </form>
  );
};

export default FormRenderer;
