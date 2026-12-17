import type { BuiltinMessageKey, MessageParams, Messages } from '@silsilalabs/messages';

export interface ValidationIssue {
  readonly key: BuiltinMessageKey | (string & {});
  readonly params?: MessageParams;
}

export type ValidationRule<TValue = unknown> = (value: TValue) => ValidationIssue | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const rules = {
  required(): ValidationRule<unknown> {
    return (value) => {
      if (value === null || value === undefined) return { key: 'validation.required' };
      if (typeof value === 'string' && value.trim().length === 0) {
        return { key: 'validation.required' };
      }
      if (Array.isArray(value) && value.length === 0) return { key: 'validation.required' };
      return null;
    };
  },

  minLength(min: number): ValidationRule<string> {
    return (value) =>
      value.length > 0 && value.length < min
        ? { key: 'validation.tooShort', params: { min, count: min } }
        : null;
  },

  maxLength(max: number): ValidationRule<string> {
    return (value) =>
      value.length > max ? { key: 'validation.tooLong', params: { max, count: max } } : null;
  },

  email(): ValidationRule<string> {
    return (value) =>
      value.trim().length > 0 && !EMAIL_RE.test(value.trim())
        ? { key: 'validation.invalidEmail' }
        : null;
  },

  amount(): ValidationRule<string | number | null | undefined> {
    return (value) => {
      if (value === null || value === undefined || value === '') return null;
      const num = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(num) && num >= 0 ? null : { key: 'validation.invalidAmount' };
    };
  },

  range(min: number, max: number): ValidationRule<number | null | undefined> {
    return (value) => {
      if (value === null || value === undefined) return null;
      return value < min || value > max
        ? { key: 'validation.outOfRange', params: { min, max } }
        : null;
    };
  },

  min(min: number): ValidationRule<number | null | undefined> {
    return (value) =>
      value !== null && value !== undefined && value < min
        ? { key: 'validation.minValue', params: { min } }
        : null;
  },

  max(max: number): ValidationRule<number | null | undefined> {
    return (value) =>
      value !== null && value !== undefined && value > max
        ? { key: 'validation.maxValue', params: { max } }
        : null;
  },

  matches(otherValue: string): ValidationRule<string> {
    return (value) => (value !== otherValue ? { key: 'validation.passwordMismatch' } : null);
  },

  custom<T>(
    predicate: (value: T) => boolean,
    key: BuiltinMessageKey | (string & {}),
    params?: MessageParams,
  ): ValidationRule<T> {
    return (value) =>
      predicate(value) ? null : { key, ...(params !== undefined ? { params } : {}) };
  },
};

export function validateValue<T>(
  value: T,
  fieldRules: readonly ValidationRule<T>[],
  messages: Messages,
): string | undefined {
  for (const rule of fieldRules) {
    const issue = rule(value);
    if (issue) return messages.t(issue.key, issue.params);
  }
  return undefined;
}

export type ValidationSchema<TValues extends Record<string, unknown>> = {
  readonly [K in keyof TValues]?: readonly ValidationRule<TValues[K]>[];
};

export function validateFields<TValues extends Record<string, unknown>>(
  values: TValues,
  schema: ValidationSchema<TValues>,
  messages: Messages,
): Partial<Record<keyof TValues, string>> {
  const errors: Partial<Record<keyof TValues, string>> = {};
  for (const key of Object.keys(schema) as (keyof TValues)[]) {
    const fieldRules = schema[key];
    if (!fieldRules) continue;
    const error = validateValue(values[key], fieldRules, messages);
    if (error !== undefined) {
      errors[key] = error;
    }
  }
  return errors;
}
