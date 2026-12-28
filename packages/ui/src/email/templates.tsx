import type { ReactNode } from 'react';
import {
  EmailButton,
  EmailCallout,
  EmailCode,
  EmailDetails,
  EmailHeading,
  EmailLayout,
  EmailText,
  messagesFor,
  type EmailBaseProps,
  type EmailDetail,
} from './parts.js';
import type { EmailMessageKey } from './strings.js';

/** Changes to an account's security that people should hear about. */
export type SecurityChange =
  'phoneChanged' | 'twoStepOn' | 'twoStepOff' | 'signInMethodAdded' | 'signInMethodRemoved';

const SECURITY_CHANGE_KEYS = {
  phoneChanged: ['email.phoneChangedTitle', 'email.phoneChangedBody'],
  twoStepOn: ['email.twoStepOnTitle', 'email.twoStepOnBody'],
  twoStepOff: ['email.twoStepOffTitle', 'email.twoStepOffBody'],
  signInMethodAdded: ['email.methodAddedTitle', 'email.methodAddedBody'],
  signInMethodRemoved: ['email.methodRemovedTitle', 'email.methodRemovedBody'],
} as const satisfies Record<SecurityChange, readonly [EmailMessageKey, EmailMessageKey]>;

const SUBJECT_KEYS = {
  confirmEmail: 'email.confirmTitle',
  welcome: 'email.welcomeTitle',
  invite: 'email.inviteTitle',
  signInCode: 'email.signInCodeTitle',
  signInLink: 'auth.signInTitle',
  verificationCode: 'email.verifyCodeTitle',
  newSignIn: 'email.newSignInTitle',
  passwordReset: 'email.resetTitle',
  passwordChanged: 'email.passwordChangedTitle',
  changeEmail: 'email.changeEmailTitle',
  emailChanged: 'email.emailChangedTitle',
  phoneChanged: 'email.phoneChangedTitle',
  twoStepOn: 'email.twoStepOnTitle',
  twoStepOff: 'email.twoStepOffTitle',
  signInMethodAdded: 'email.methodAddedTitle',
  signInMethodRemoved: 'email.methodRemovedTitle',
  accountDeleted: 'email.accountDeletedTitle',
  receipt: 'email.receiptTitle',
  paymentFailed: 'email.paymentFailedTitle',
  planCancelled: 'email.planCancelledTitle',
  dataExport: 'email.exportTitle',
  supportReceived: 'email.supportTitle',
} as const satisfies Record<string, EmailMessageKey | 'auth.signInTitle'>;

export type EmailSubjectKind = keyof typeof SUBJECT_KEYS;

/** Subjects that name a day, such as when a trial ends. */
const DATED_SUBJECT_KEYS = {
  trialEnding: 'email.trialEndingTitle',
  planRenewing: 'email.renewingTitle',
  deletionScheduled: 'email.deletionScheduledTitle',
} as const satisfies Record<string, EmailMessageKey>;

export type EmailDatedSubjectKind = keyof typeof DATED_SUBJECT_KEYS;

/** The subject line for a built-in template: the same words as its heading. */
export function emailSubject(
  kind: EmailSubjectKind,
  props: Pick<EmailBaseProps, 'brand' | 'appName' | 'locale'>,
): string;
export function emailSubject(
  kind: EmailDatedSubjectKind,
  props: Pick<EmailBaseProps, 'brand' | 'appName' | 'locale'> & { readonly date: string },
): string;
export function emailSubject(
  kind: EmailSubjectKind | EmailDatedSubjectKind,
  props: Pick<EmailBaseProps, 'brand' | 'appName' | 'locale'> & { readonly date?: string },
): string {
  const m = messagesFor(props);
  return kind in DATED_SUBJECT_KEYS
    ? m.t(DATED_SUBJECT_KEYS[kind as EmailDatedSubjectKind], { date: props.date ?? '' })
    : m.t(SUBJECT_KEYS[kind as EmailSubjectKind]);
}

/** "Wasn't you?" with a way to act on it, for notices about something already done. */
function NotYou({ base, secureUrl }: { base: EmailBaseProps; secureUrl: string | undefined }) {
  const m = messagesFor(base);
  return (
    <>
      <EmailText brand={base.brand}>{m.t('email.wasYou')}</EmailText>
      <EmailCallout
        brand={base.brand}
        title={m.t('email.notYouTitle')}
        actionLabel={m.t('email.secureAccount')}
        actionUrl={secureUrl}
      >
        {m.t('email.notYouSecure')}
      </EmailCallout>
    </>
  );
}

export interface SignInCodeEmailProps extends EmailBaseProps {
  /** The one-time code to show. */
  readonly code: string;
  /** Minutes until the code expires. Leave out to say nothing about expiry. */
  readonly minutes?: number;
}

function CodeEmail({
  code,
  minutes,
  title,
  body,
  ...base
}: SignInCodeEmailProps & { readonly title: string; readonly body: string }) {
  const m = messagesFor(base);
  return (
    <EmailLayout {...base} preview={`${title}: ${code}`}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      <EmailCode brand={base.brand} code={code} />
      {minutes !== undefined && (
        <EmailText brand={base.brand}>{m.t('email.codeExpires', { count: minutes })}</EmailText>
      )}
      <EmailText brand={base.brand} tone="muted">
        {m.t('email.neverShareCode')} {m.t('email.ignoreIfNotYou')}
      </EmailText>
    </EmailLayout>
  );
}

/** A one-time sign-in code. */
export function SignInCodeEmail(props: SignInCodeEmailProps) {
  const m = messagesFor(props);
  return (
    <CodeEmail {...props} title={m.t('email.signInCodeTitle')} body={m.t('email.signInCodeBody')} />
  );
}

export type VerificationCodeEmailProps = SignInCodeEmailProps;

/** A one-time code to confirm it's the person, before a sensitive change or as a second step. */
export function VerificationCodeEmail(props: VerificationCodeEmailProps) {
  const m = messagesFor(props);
  return (
    <CodeEmail {...props} title={m.t('email.verifyCodeTitle')} body={m.t('email.verifyCodeBody')} />
  );
}

export interface SignInLinkEmailProps extends EmailBaseProps {
  /** The sign-in link. */
  readonly url: string;
}

/** A magic sign-in link. */
export function SignInLinkEmail({ url, ...base }: SignInLinkEmailProps) {
  const m = messagesFor(base);
  const title = m.t('auth.signInTitle');
  return (
    <EmailLayout {...base} preview={title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{m.t('email.signInLinkBody')}</EmailText>
      <EmailButton brand={base.brand} href={url} locale={base.locale}>
        {m.t('auth.signIn')}
      </EmailButton>
      <EmailText brand={base.brand} tone="muted">
        {m.t('email.ignoreIfNotYou')}
      </EmailText>
    </EmailLayout>
  );
}

interface LinkEmailProps extends EmailBaseProps {
  /** The link the button opens, such as the confirm or reset page. */
  readonly url: string;
  /** A code to type instead of opening the link. */
  readonly code?: string;
  /** Minutes until the link (and code) expires. Leave out to say nothing about expiry. */
  readonly minutes?: number;
}

function LinkEmail({
  url,
  code,
  minutes,
  title,
  body,
  action,
  ignore,
  children,
  ...base
}: LinkEmailProps & {
  readonly title: string;
  readonly body: string;
  readonly action: string;
  readonly ignore: string;
  readonly children?: ReactNode;
}) {
  const m = messagesFor(base);
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {children}
      {minutes !== undefined && (
        <EmailText brand={base.brand}>{m.t('email.linkExpires', { count: minutes })}</EmailText>
      )}
      <EmailButton brand={base.brand} href={url} locale={base.locale}>
        {action}
      </EmailButton>
      {code !== undefined && (
        <>
          <EmailText brand={base.brand}>{m.t('email.orUseCode')}</EmailText>
          <EmailCode brand={base.brand} code={code} />
        </>
      )}
      <EmailText brand={base.brand} tone="muted">
        {ignore}
      </EmailText>
    </EmailLayout>
  );
}

export type ConfirmEmailEmailProps = LinkEmailProps;

/** Sent on sign-up, to check the address belongs to the person. */
export function ConfirmEmailEmail(props: ConfirmEmailEmailProps) {
  const m = messagesFor(props);
  return (
    <LinkEmail
      {...props}
      title={m.t('email.confirmTitle')}
      body={m.t('email.confirmBody')}
      action={m.t('email.confirmAction')}
      ignore={m.t('email.confirmIgnore')}
    />
  );
}

export type PasswordResetEmailProps = LinkEmailProps;

/** Sent when someone asks to reset a password. */
export function PasswordResetEmail(props: PasswordResetEmailProps) {
  const m = messagesFor(props);
  return (
    <LinkEmail
      {...props}
      title={m.t('email.resetTitle')}
      body={m.t('email.resetBody')}
      action={m.t('email.resetAction')}
      ignore={m.t('email.resetIgnore')}
    />
  );
}

export interface ChangeEmailEmailProps extends LinkEmailProps {
  /** The address being added, shown so the person can check it. */
  readonly newEmail: string;
}

/** Sent to a new address, to confirm it before the account switches to it. */
export function ChangeEmailEmail({ newEmail, ...props }: ChangeEmailEmailProps) {
  const m = messagesFor(props);
  return (
    <LinkEmail
      {...props}
      title={m.t('email.changeEmailTitle')}
      body={m.t('email.changeEmailBody')}
      action={m.t('email.confirmAction')}
      ignore={m.t('email.changeEmailIgnore')}
    >
      <EmailDetails
        brand={props.brand}
        locale={props.locale}
        items={[{ label: m.t('email.detailEmail'), value: newEmail }]}
      />
    </LinkEmail>
  );
}

export interface InviteEmailProps extends LinkEmailProps {
  /** Who sent the invitation. */
  readonly inviterName?: string;
}

/** An invitation to create an account. */
export function InviteEmail({ inviterName, ...props }: InviteEmailProps) {
  const m = messagesFor(props);
  return (
    <LinkEmail
      {...props}
      title={m.t('email.inviteTitle')}
      body={
        inviterName !== undefined
          ? m.t('email.inviteBodyFrom', { name: inviterName })
          : m.t('email.inviteBody')
      }
      action={m.t('email.inviteAction')}
      ignore={m.t('email.inviteIgnore')}
    />
  );
}

export interface WelcomeEmailProps extends EmailBaseProps {
  /** Where the button goes, such as the app's home page. */
  readonly actionUrl: string;
  /** The person's first name, for the greeting. */
  readonly name?: string;
  /** Your own welcome copy, under the greeting. Defaults to "Your account is ready." */
  readonly children?: ReactNode;
}

/** A welcome email with a button into the app. */
export function WelcomeEmail({ actionUrl, name, children, ...base }: WelcomeEmailProps) {
  const m = messagesFor(base);
  const title = m.t('email.welcomeTitle');
  return (
    <EmailLayout {...base} preview={title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      {name !== undefined && (
        <EmailText brand={base.brand}>{m.t('email.welcomeGreeting', { name })}</EmailText>
      )}
      <EmailText brand={base.brand}>{children ?? m.t('email.welcomeBody')}</EmailText>
      <EmailButton brand={base.brand} href={actionUrl} locale={base.locale} showLink={false}>
        {m.t('email.openApp')}
      </EmailButton>
    </EmailLayout>
  );
}

interface SecurityNoticeProps extends EmailBaseProps {
  /** Your page for changing the password and signing out devices. Adds a link to it. */
  readonly secureUrl?: string;
  /** When it happened, already formatted in the person's language and time zone. */
  readonly time?: string;
}

function SecurityNotice({
  title,
  body,
  details,
  secureUrl,
  time,
  ...base
}: SecurityNoticeProps & {
  readonly title: string;
  readonly body: string;
  readonly details: readonly (EmailDetail | false)[];
}) {
  const m = messagesFor(base);
  const items = [...details, time !== undefined && { label: m.t('email.detailTime'), value: time }];
  const shown = items.filter((item) => item !== false);
  return (
    <EmailLayout {...base} preview={body} reason={m.t('email.accountReason')}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {shown.length > 0 && <EmailDetails brand={base.brand} locale={base.locale} items={shown} />}
      <NotYou base={base} secureUrl={secureUrl} />
    </EmailLayout>
  );
}

export interface NewSignInEmailProps extends SecurityNoticeProps {
  /** Such as "Chrome on Windows". */
  readonly device: string;
  /** An approximate place, such as "Dubai, United Arab Emirates". */
  readonly location?: string;
  /** The IP address of the sign-in. Leave out to not show it. */
  readonly ip?: string;
}

/** Sent after a sign-in from a device or place the account hasn't used before. */
export function NewSignInEmail({ device, location, ip, ...props }: NewSignInEmailProps) {
  const m = messagesFor(props);
  return (
    <SecurityNotice
      {...props}
      title={m.t('email.newSignInTitle')}
      body={m.t('email.newSignInBody')}
      details={[
        { label: m.t('email.detailDevice'), value: device },
        location !== undefined && { label: m.t('email.detailLocation'), value: location },
        ip !== undefined && { label: m.t('email.detailIp'), value: ip },
      ]}
    />
  );
}

export type PasswordChangedEmailProps = SecurityNoticeProps;

/** Sent after a password changes. */
export function PasswordChangedEmail(props: PasswordChangedEmailProps) {
  const m = messagesFor(props);
  return (
    <SecurityNotice
      {...props}
      title={m.t('email.passwordChangedTitle')}
      body={m.t('email.passwordChangedBody')}
      details={[]}
    />
  );
}

export interface EmailChangedEmailProps extends SecurityNoticeProps {
  /** The address the account used before. */
  readonly oldEmail: string;
  /** The address the account uses now. */
  readonly newEmail: string;
}

/** Sent to the old address after the account moves to a new one. */
export function EmailChangedEmail({ oldEmail, newEmail, ...props }: EmailChangedEmailProps) {
  const m = messagesFor(props);
  return (
    <SecurityNotice
      {...props}
      title={m.t('email.emailChangedTitle')}
      body={m.t('email.emailChangedBody')}
      details={[
        { label: m.t('email.detailOld'), value: oldEmail },
        { label: m.t('email.detailNew'), value: newEmail },
      ]}
    />
  );
}

export interface SecurityChangeEmailProps extends SecurityNoticeProps {
  /** Which change happened. Sets the title and text. */
  readonly change: SecurityChange;
  /** What was added, removed or changed, such as "Authenticator app", "Google" or a number. */
  readonly detail?: string;
}

/** Sent after a phone number, two-step verification or sign-in method changes. */
export function SecurityChangeEmail({ change, detail, ...props }: SecurityChangeEmailProps) {
  const m = messagesFor(props);
  const [title, body] = SECURITY_CHANGE_KEYS[change];
  return (
    <SecurityNotice
      {...props}
      title={m.t(title)}
      body={m.t(body)}
      details={[
        detail !== undefined && {
          label: m.t(change === 'phoneChanged' ? 'email.detailPhone' : 'email.detailMethod'),
          value: detail,
        },
      ]}
    />
  );
}

export interface AccountDeletedEmailProps extends EmailBaseProps {
  /** What happens to the data, or how to undo it. Your app knows this; the template doesn't. */
  readonly children?: ReactNode;
}

/** Confirms that an account was deleted. */
export function AccountDeletedEmail({ children, ...base }: AccountDeletedEmailProps) {
  const m = messagesFor(base);
  const title = m.t('email.accountDeletedTitle');
  const body = m.t('email.accountDeletedBody');
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {children !== undefined && <EmailText brand={base.brand}>{children}</EmailText>}
    </EmailLayout>
  );
}

export interface NotificationEmailProps extends EmailBaseProps {
  /** The heading, and the inbox preview line unless `preview` is set. */
  readonly title: string;
  /** The main text. */
  readonly body: ReactNode;
  /** The inbox preview line. Defaults to the title. */
  readonly preview?: string;
  /** Facts under the text, such as the amount and due date of a bill. */
  readonly details?: readonly EmailDetail[];
  /** The button's label. Needs `actionUrl` too. */
  readonly actionLabel?: string;
  /** Where the button goes. Needs `actionLabel` too. */
  readonly actionUrl?: string;
}

/** A general notice with an optional button, such as a bill reminder or an alert. */
export function NotificationEmail({
  title,
  body,
  preview,
  details,
  actionLabel,
  actionUrl,
  ...base
}: NotificationEmailProps) {
  return (
    <EmailLayout {...base} preview={preview ?? title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {details !== undefined && (
        <EmailDetails brand={base.brand} locale={base.locale} items={details} />
      )}
      {actionUrl !== undefined && actionLabel !== undefined && (
        <EmailButton brand={base.brand} href={actionUrl} locale={base.locale} showLink={false}>
          {actionLabel}
        </EmailButton>
      )}
    </EmailLayout>
  );
}
