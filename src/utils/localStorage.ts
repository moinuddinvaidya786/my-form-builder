import type { FormSchema } from '../types/types';

const STORAGE_KEY = 'form_builder_forms_v1';

export const loadFormsFromStorage = (): FormSchema[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FormSchema[];
  } catch (e) {
    console.error('loadFormsFromStorage error', e);
    return [];
  }
};

export const saveFormsToStorage = (forms: FormSchema[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
  } catch (e) {
    console.error('saveFormsToStorage error', e);
  }
};
