/**
 * Email templates per brand, built on React Email. Render them on the server with
 * `render()` from `@react-email/components` (an optional peer dependency):
 *
 *   const html = await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />);
 *   const subject = emailSubject('signInCode', { brand: 'sifr' });
 *
 * Colours are the brand's token values as hex, since mail clients can't read CSS
 * variables. Built-in strings are in English or Arabic.
 */
export {
  EMAIL_BRANDS,
  EmailAmounts,
  EmailButton,
  EmailCallout,
  EmailCode,
  EmailDetails,
  EmailDivider,
  EmailHeading,
  EmailLayout,
  EmailText,
  emailTheme,
  type EmailAmount,
  type EmailBaseProps,
  type EmailBrand,
  type EmailDetail,
  type EmailLayoutProps,
  type EmailTheme,
} from './parts.js';
export { EMAIL_MESSAGES } from './strings.js';
export {
  AccountDeletedEmail,
  ChangeEmailEmail,
  ConfirmEmailEmail,
  EmailChangedEmail,
  InviteEmail,
  NewSignInEmail,
  NotificationEmail,
  PasswordChangedEmail,
  PasswordResetEmail,
  SecurityChangeEmail,
  SignInCodeEmail,
  SignInLinkEmail,
  VerificationCodeEmail,
  WelcomeEmail,
  emailSubject,
  type AccountDeletedEmailProps,
  type ChangeEmailEmailProps,
  type ConfirmEmailEmailProps,
  type EmailChangedEmailProps,
  type EmailDatedSubjectKind,
  type EmailSubjectKind,
  type InviteEmailProps,
  type NewSignInEmailProps,
  type NotificationEmailProps,
  type PasswordChangedEmailProps,
  type PasswordResetEmailProps,
  type SecurityChange,
  type SecurityChangeEmailProps,
  type SignInCodeEmailProps,
  type SignInLinkEmailProps,
  type VerificationCodeEmailProps,
  type WelcomeEmailProps,
} from './templates.js';
export {
  DataExportEmail,
  DeletionScheduledEmail,
  NewsEmail,
  PaymentFailedEmail,
  PlanEmail,
  ReceiptEmail,
  SummaryEmail,
  SupportReceivedEmail,
  type DataExportEmailProps,
  type DeletionScheduledEmailProps,
  type NewsEmailProps,
  type NewsItem,
  type PaymentFailedEmailProps,
  type PlanEmailProps,
  type ReceiptEmailProps,
  type SummaryEmailProps,
  type SupportReceivedEmailProps,
} from './productTemplates.js';
