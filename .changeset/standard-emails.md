---
'@silsilalabs/ui': minor
---

Standard emails for every app in `@silsilalabs/ui/email`. New templates: `ConfirmEmailEmail`, `InviteEmail`, `VerificationCodeEmail`, `PasswordResetEmail`, `PasswordChangedEmail`, `NewSignInEmail`, `ChangeEmailEmail`, `EmailChangedEmail`, `SecurityChangeEmail`, `DeletionScheduledEmail`, `AccountDeletedEmail`, `ReceiptEmail`, `PaymentFailedEmail`, `PlanEmail`, `SummaryEmail`, `DataExportEmail`, `SupportReceivedEmail` and `NewsEmail`, in English and Arabic. `emailSubject()` gives matching subject lines, and `EmailDetails`, `EmailAmounts` and `EmailCallout` help build your own.

All emails, including the existing ones, have a new look: a brand-coloured header band and a dark palette for mail clients that support it. The app name now shows beside `logoSrc`; if your image already includes the name, set `logoType="lockup"` and use the on-dark version.
