// evaluate derived formulas safely using expr-eval
import { Parser } from 'expr-eval';
import type { FieldSchema } from '../types/types';

// values: record of fieldName -> value
export const evaluateDerived = (field: FieldSchema, values: Record<string, any>) => {
  if (!field.derived) return undefined;
  const { formula, parents } = field.derived;

  const parser = new Parser({
    // disable potentially unsafe features (expr-eval is safe for arithmetic/logic)
  });

  // helpers we expose to expressions
  const helpers = {
    today: () => new Date().toISOString().slice(0, 10),
    // yearsBetween('yyyy-mm-dd')
    yearsBetween: (dateString: string) => {
      if (!dateString) return null;
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return null;
      const now = new Date();
      let years = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) years -= 1;
      return years;
    },
    num: (v: any) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    }
  };

  const ctx: Record<string, any> = { ...helpers };

  // add parent values to context under their names
  (parents || []).forEach((name) => {
    ctx[name] = values[name];
  });

  try {
    const expr = parser.parse(formula);
    const result = expr.evaluate(ctx);
    return result;
  } catch (err) {
    console.error('evaluateDerived error', err);
    return undefined;
  }
};
