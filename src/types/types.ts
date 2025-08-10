// Field types and form schema types used across the app
export type FieldKind =
  | 'text'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'derived';

export interface ValidationRules {
  notEmpty?: boolean;
  minLength?: number | null;
  maxLength?: number | null;
  email?: boolean;
  customPassword?: boolean; // min8 and must contain number
}

export interface DerivedSpec {
  parents: string[]; // parent field names (we will use unique 'name' per field)
  formula: string; // expression string for expr-eval
}

export interface FieldSchema {
  id: string;
  kind: FieldKind;
  name: string; // unique key used in preview
  label: string;
  required?: boolean;
  defaultValue?: any;
  options?: string[]; // for select/radio/checkbox (checkbox uses multiple options)
  validation?: ValidationRules;
  derived?: DerivedSpec | null;
}

export interface FormSchema {
  id: string;
  name: string;
  createdAt: string; // ISO
  fields: FieldSchema[];
}
