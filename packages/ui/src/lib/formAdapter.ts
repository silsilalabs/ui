/**
 * Connects react-hook-form (and any resolver, such as zod) to the library's fields.
 * `react-hook-form` is an optional peer dependency: install it to use this module.
 *
 * ```tsx
 * const form = useForm<Values>({ resolver: zodResolver(schema) });
 * <TextField label="Email" {...registerField(form, 'email')} />
 * <Select label="Account" options={accounts} {...useFormField({ control: form.control, name: 'account' })} />
 * ```
 *
 * Error messages that are message keys (`'validation.required'`) are translated into
 * the current language; any other message is shown as written.
 */
import {
  get,
  useController,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
  type UseControllerProps,
  type UseFormRegisterReturn,
  type UseFormReturn,
} from 'react-hook-form';
import type { Messages } from '@silsilalabs/messages';
import { useMessages } from '../foundations/MessagesContext.js';

/** Translates a message key such as `validation.required`, or returns the text as is. */
export function translateError(messages: Messages, message: unknown): string | undefined {
  if (typeof message !== 'string' || message.length === 0) return undefined;
  return messages.has(message) ? messages.t(message) : message;
}

export type RegisteredFieldProps<N extends string> = UseFormRegisterReturn<N> & {
  readonly error?: string;
};

/**
 * Props for a field whose `onChange` gives an event from a native input (`TextField`,
 * `TextArea`, `PasswordField`): react-hook-form's `register` plus a translated `error`.
 * Call it in render, as you would `register`. `MoneyField` and `SearchField` give a value,
 * so they use `useFormField`.
 */
export function registerField<T extends FieldValues, N extends FieldPath<T>>(
  form: Pick<UseFormReturn<T>, 'register' | 'formState'>,
  name: N,
  options?: RegisterOptions<T, N>,
  messages?: Messages,
): RegisteredFieldProps<N> {
  const registered = form.register(name, options);
  const raw = (get(form.formState.errors, name) as { message?: unknown } | undefined)?.message;
  const error = messages
    ? translateError(messages, raw)
    : typeof raw === 'string'
      ? raw
      : undefined;
  return error ? { ...registered, error } : registered;
}

/**
 * Same as `registerField`, as a hook that translates errors with the current
 * language from `ThemeProvider` or `MessagesProvider`.
 */
export function useRegisterField<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'register' | 'formState'>,
) {
  const messages = useMessages();
  return <N extends FieldPath<T>>(name: N, options?: RegisterOptions<T, N>) =>
    registerField(form, name, options, messages);
}

export interface FormFieldControl<V> {
  readonly name: string;
  readonly value: V;
  readonly onChange: (value: V) => void;
  readonly onBlur: () => void;
  readonly error?: string;
  readonly disabled?: boolean;
}

/**
 * Props for a field whose `onChange` gives a value rather than an event: `Select`,
 * `Combobox`, `DatePicker`, `TimePicker`, `DateTimeField`, `MoneyField`, `NumberField`,
 * `SearchField`, `PhoneField`, `Rating`, `ColorInput`, `Slider`, `SegmentedControl` and
 * the like.
 */
export function useFormField<T extends FieldValues, N extends FieldPath<T>>(
  props: UseControllerProps<T, N>,
): FormFieldControl<T[N]> {
  const messages = useMessages();
  const { field, fieldState } = useController(props);
  const error = translateError(messages, fieldState.error?.message);
  return {
    name: field.name,
    value: field.value,
    onChange: field.onChange,
    onBlur: field.onBlur,
    ...(error ? { error } : {}),
    ...(field.disabled ? { disabled: true } : {}),
  };
}

/** Props for `Checkbox` and `Switch`, which take `isSelected` and give a boolean. */
export function useCheckboxField<T extends FieldValues, N extends FieldPath<T>>(
  props: UseControllerProps<T, N>,
) {
  const messages = useMessages();
  const { field, fieldState } = useController(props);
  const error = translateError(messages, fieldState.error?.message);
  return {
    name: field.name,
    isSelected: Boolean(field.value),
    onChange: (selected: boolean) => field.onChange(selected),
    onBlur: field.onBlur,
    ...(error ? { error, isInvalid: true } : {}),
    ...(field.disabled ? { isDisabled: true } : {}),
  };
}
