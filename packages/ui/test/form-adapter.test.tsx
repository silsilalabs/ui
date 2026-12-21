import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { describe, expect, it, vi } from 'vitest';
import { Button, Checkbox, MessagesProvider, Select, TextField } from '../src/index.js';
import {
  registerField,
  useCheckboxField,
  useFormField,
  useRegisterField,
} from '../src/lib/formAdapter.js';

const schema = z.object({
  email: z.string().min(1, 'validation.required').email('validation.invalidEmail'),
  account: z.string().min(1, 'Pick an account'),
  terms: z.literal(true, { message: 'validation.required' }),
});
type Values = z.infer<typeof schema>;

function SignUp({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', account: '', terms: false as unknown as true },
  });
  const field = useRegisterField(form);
  const account = useFormField({ control: form.control, name: 'account' });
  const terms = useCheckboxField({ control: form.control, name: 'terms' });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <TextField label="Email" {...field('email')} />
      <Select
        label="Account"
        options={[
          { value: 'cash', label: 'Cash' },
          { value: 'bank', label: 'Bank' },
        ]}
        value={account.value || null}
        onChange={account.onChange}
        {...(account.error ? { error: account.error } : {})}
      />
      <Checkbox
        isSelected={terms.isSelected}
        onChange={terms.onChange}
        {...(terms.error ? { error: terms.error } : {})}
        label="I agree"
      />
      <Button type="submit">Create account</Button>
    </form>
  );
}

describe('form adapter', () => {
  it('shows translated zod errors on the fields and submits valid values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignUp onSubmit={onSubmit} />);
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Pick an account')).toBeInTheDocument();
    expect(screen.getAllByText('This field is required.').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('textbox', { name: /Email/ })).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByRole('textbox', { name: /Email/ }), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();

    await user.clear(screen.getByRole('textbox', { name: /Email/ }));
    await user.type(screen.getByRole('textbox', { name: /Email/ }), 'sara@example.com');
    await user.click(screen.getByRole('button', { name: /Account/ }));
    await user.click(await screen.findByRole('option', { name: 'Bank' }));
    await user.click(screen.getByRole('checkbox', { name: 'I agree' }));
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    await vi.waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        { email: 'sara@example.com', account: 'bank', terms: true },
        expect.anything(),
      ),
    );
  });

  it('translates message keys into Arabic', async () => {
    const user = userEvent.setup();
    render(
      <MessagesProvider locale="ar">
        <SignUp onSubmit={() => {}} />
      </MessagesProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect((await screen.findAllByText('هذا الحقل مطلوب.')).length).toBeGreaterThanOrEqual(1);
  });

  it('registerField works without a hook and leaves plain messages alone', () => {
    const register = vi.fn((name: string) => ({
      name,
      onChange: async () => {},
      onBlur: async () => {},
      ref: () => {},
    }));
    const form = {
      register,
      formState: { errors: { email: { type: 'custom', message: 'Already taken' } } },
    } as never;
    const props = registerField(form, 'email' as never);
    expect(props.name).toBe('email');
    expect(props.error).toBe('Already taken');
  });
});
