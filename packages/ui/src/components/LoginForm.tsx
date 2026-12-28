import { useState, type FormEvent, type ReactNode } from 'react';
import { MailCheck } from 'lucide-react';
import { Divider } from '../foundations/Divider.js';
import { Heading, type HeadingLevel } from '../foundations/Heading.js';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Stack } from '../foundations/Stack.js';
import { Text } from '../foundations/Text.js';
import { rules, validateFields } from '../lib/validation.js';
import { cx } from '../lib/variants.js';
import { Alert } from './Alert.js';
import { Button } from './Button.js';
import { Panel, PanelBody, PanelFooter } from './Card.js';
import { Form } from './Form.js';
import { PasswordField } from './PasswordField.js';
import { TextField } from './TextField.js';

export interface LoginSubmission {
  readonly email: string;
  readonly password?: string;
}

export interface LoginFormProps {
  /** `magic-link` (default) asks for an email only; `password` adds a password field. */
  readonly mode?: 'magic-link' | 'password';
  /** Heading. Defaults to the "Sign in to {app}" message. */
  readonly title?: ReactNode;
  /** Text under the heading. In `magic-link` mode it defaults to the sign-in hint message. */
  readonly subtitle?: ReactNode;
  /** Shown above the heading, and on the "Check your email" screen. */
  readonly logo?: ReactNode;
  /** Content above the email form, such as a Google sign-in button, followed by an "or with your email" divider. */
  readonly googleSlot?: ReactNode;
  /** Content for the panel footer. */
  readonly footer?: ReactNode;
  /** Error shown at the top, such as a message from your server. Takes the place of the built-in failure message. */
  readonly error?: string | null;
  /** Disables the fields and shows the submit button as loading. */
  readonly loading?: boolean;
  /** Starting value of the email field. */
  readonly initialEmail?: string;
  /** Controlled "check your email" state (defaults to internal state after magic-link submit). */
  readonly linkSentTo?: string | null;
  /** Called when people press "Use a different email" on the "Check your email" screen. */
  readonly onResetLinkSent?: () => void;
  /** Called after validation with the trimmed, lower-case email, plus the password in `password` mode. A rejected promise shows the "Sign-in did not complete" message. */
  readonly onSubmit: (payload: LoginSubmission) => void | Promise<void>;
  /** Class for the panel. */
  readonly className?: string;
  /**
   * Heading level for the form title. Use 1 when the form is the whole page
   * (a standalone sign-in screen). Defaults to 2.
   */
  readonly headingLevel?: HeadingLevel;
}

export function LoginForm({
  mode = 'magic-link',
  title,
  subtitle,
  logo,
  googleSlot,
  footer,
  error: externalError,
  loading: externalLoading = false,
  initialEmail = '',
  linkSentTo: controlledSentTo,
  onResetLinkSent,
  onSubmit,
  className,
  headingLevel = 2,
}: LoginFormProps) {
  const messages = useMessages();
  const { t } = messages;
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [internalSentTo, setInternalSentTo] = useState<string | null>(null);

  const isLoading = externalLoading || submitting;
  const sentEmail = controlledSentTo !== undefined ? controlledSentTo : internalSentTo;
  const displayError = externalError ?? submitError;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const nextErrors = validateFields(
      { email: trimmedEmail, password },
      {
        email: [rules.required(), rules.email()],
        ...(mode === 'password' ? { password: [rules.required()] } : {}),
      },
      messages,
    );

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        email: trimmedEmail,
        ...(mode === 'password' ? { password } : {}),
      });
      if (mode === 'magic-link' && controlledSentTo === undefined) {
        setInternalSentTo(trimmedEmail);
      }
    } catch {
      setSubmitError(t('auth.signInFailed'));
    } finally {
      setSubmitting(false);
    }
  }

  if (sentEmail) {
    return (
      <Panel className={cx('sl-login', className)}>
        <PanelBody>
          <Stack gap="4" align="center">
            {logo}
            <Icon icon={MailCheck} size="xl" tone="primary" />
            <Heading level={headingLevel} size="title" align="center">
              {t('auth.checkEmailTitle')}
            </Heading>
            <Text variant="body" tone="muted" align="center">
              {t('auth.checkEmailBody', { email: sentEmail })}
            </Text>
            <Button
              variant="ghost"
              onClick={() => {
                setInternalSentTo(null);
                onResetLinkSent?.();
              }}
            >
              {t('auth.tryDifferentEmail')}
            </Button>
          </Stack>
        </PanelBody>
      </Panel>
    );
  }

  return (
    <Panel className={cx('sl-login', className)}>
      <div className="sl-login__header">
        {logo && <div className="sl-login__logo">{logo}</div>}
        <Heading level={headingLevel} size="section">
          {title ?? t('auth.signInTitle')}
        </Heading>
        {(subtitle ?? (mode === 'magic-link' ? t('auth.signInHint') : undefined)) && (
          <Text variant="label" tone="muted">
            {subtitle ?? t('auth.signInHint')}
          </Text>
        )}
      </div>
      <PanelBody>
        <Stack gap="4">
          {displayError && <Alert tone="danger">{displayError}</Alert>}

          {googleSlot && (
            <>
              {googleSlot}
              <Divider label={t('auth.orWithEmail')} />
            </>
          )}

          <Form onSubmit={(e) => void handleSubmit(e)}>
            <TextField
              label={t('auth.emailLabel')}
              type="email"
              name="email"
              autoComplete="email"
              required
              disabled={isLoading}
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
            />

            {mode === 'password' && (
              <PasswordField
                label={t('auth.passwordLabel')}
                name="password"
                autoComplete="current-password"
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
              />
            )}

            <Button type="submit" variant="primary" fullWidth loading={isLoading}>
              {isLoading
                ? t('auth.sending')
                : mode === 'magic-link'
                  ? t('auth.sendLink')
                  : t('auth.signIn')}
            </Button>
          </Form>
        </Stack>
      </PanelBody>
      {footer && <PanelFooter>{footer}</PanelFooter>}
    </Panel>
  );
}

LoginForm.displayName = 'LoginForm';
