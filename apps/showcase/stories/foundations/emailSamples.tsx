import type { ReactElement } from 'react';
import {
  AccountDeletedEmail,
  ChangeEmailEmail,
  ConfirmEmailEmail,
  DataExportEmail,
  DeletionScheduledEmail,
  EmailChangedEmail,
  InviteEmail,
  NewSignInEmail,
  NewsEmail,
  NotificationEmail,
  PasswordChangedEmail,
  PasswordResetEmail,
  PaymentFailedEmail,
  PlanEmail,
  ReceiptEmail,
  SecurityChangeEmail,
  SignInCodeEmail,
  SignInLinkEmail,
  SummaryEmail,
  SupportReceivedEmail,
  VerificationCodeEmail,
  WelcomeEmail,
  emailSubject,
  type EmailBaseProps,
} from '@silsilalabs/ui/email';

export interface EmailSample {
  readonly id: string;
  readonly group: 'account' | 'security' | 'billing' | 'product';
  /** When to send it. */
  readonly label: string;
  readonly subject: string;
  readonly element: ReactElement;
}

const SITE = 'https://app.example';

/** Every template with made-up details, in either language. */
export function emailSamples(base: EmailBaseProps): readonly EmailSample[] {
  const ar = base.locale === 'ar';
  const pick = (en: string, arabic: string) => (ar ? arabic : en);
  const time = pick('24 December 2026, 2:38 PM (Dubai)', '24 ديسمبر 2026، 2:38 م (دبي)');
  const date = pick('31 December', '31 ديسمبر');
  const plan = pick('Plus monthly', 'بلس الشهري');
  const secureUrl = `${SITE}/security`;
  const summaryTitle = pick('Your spending in November', 'مصروفاتك في نوفمبر');
  const billTitle = pick(
    'Your electricity bill is due Friday',
    'فاتورة الكهرباء مستحقة يوم الجمعة',
  );
  const newsTitle = pick("What's new in December", 'الجديد في ديسمبر');

  return [
    {
      id: 'confirm-email',
      group: 'account',
      label: 'New account: confirm the address',
      subject: emailSubject('confirmEmail', base),
      element: (
        <ConfirmEmailEmail
          {...base}
          url={`${SITE}/confirm?token=demo`}
          code="482913"
          minutes={60}
        />
      ),
    },
    {
      id: 'welcome',
      group: 'account',
      label: 'Account ready: welcome',
      subject: emailSubject('welcome', base),
      element: <WelcomeEmail {...base} name={pick('Sara', 'سارة')} actionUrl={SITE} />,
    },
    {
      id: 'invite',
      group: 'account',
      label: 'Invited by someone',
      subject: emailSubject('invite', base),
      element: (
        <InviteEmail {...base} inviterName={pick('Sara', 'سارة')} url={`${SITE}/invite/demo`} />
      ),
    },
    {
      id: 'sign-in-code',
      group: 'account',
      label: 'Sign in with a code (OTP)',
      subject: emailSubject('signInCode', base),
      element: <SignInCodeEmail {...base} code="482913" minutes={10} />,
    },
    {
      id: 'sign-in-link',
      group: 'account',
      label: 'Sign in with a link',
      subject: emailSubject('signInLink', base),
      element: <SignInLinkEmail {...base} url={`${SITE}/auth?token=demo`} />,
    },
    {
      id: 'verification-code',
      group: 'account',
      label: 'Second step, or before a sensitive change',
      subject: emailSubject('verificationCode', base),
      element: <VerificationCodeEmail {...base} code="730264" minutes={5} />,
    },
    {
      id: 'password-reset',
      group: 'account',
      label: 'Forgot password',
      subject: emailSubject('passwordReset', base),
      element: <PasswordResetEmail {...base} url={`${SITE}/reset?token=demo`} minutes={60} />,
    },
    {
      id: 'change-email',
      group: 'account',
      label: 'Changing address: sent to the new one',
      subject: emailSubject('changeEmail', base),
      element: (
        <ChangeEmailEmail
          {...base}
          newEmail="sara.new@example.com"
          url={`${SITE}/confirm?token=demo`}
        />
      ),
    },
    {
      id: 'new-sign-in',
      group: 'security',
      label: 'Sign-in from a new device or location',
      subject: emailSubject('newSignIn', base),
      element: (
        <NewSignInEmail
          {...base}
          device={pick('Chrome on Windows', 'كروم على ويندوز')}
          location={pick('Dubai, United Arab Emirates', 'دبي، الإمارات العربية المتحدة')}
          ip="203.0.113.24"
          time={time}
          secureUrl={secureUrl}
        />
      ),
    },
    {
      id: 'password-changed',
      group: 'security',
      label: 'Password changed',
      subject: emailSubject('passwordChanged', base),
      element: <PasswordChangedEmail {...base} time={time} secureUrl={secureUrl} />,
    },
    {
      id: 'email-changed',
      group: 'security',
      label: 'Address changed: sent to the old one',
      subject: emailSubject('emailChanged', base),
      element: (
        <EmailChangedEmail
          {...base}
          oldEmail="sara@example.com"
          newEmail="sara.new@example.com"
          time={time}
          secureUrl={secureUrl}
        />
      ),
    },
    {
      id: 'two-step-on',
      group: 'security',
      label: 'Two-step verification, phone or sign-in method changed',
      subject: emailSubject('twoStepOn', base),
      element: (
        <SecurityChangeEmail
          {...base}
          change="twoStepOn"
          detail={pick('Authenticator app', 'تطبيق المصادقة')}
          time={time}
          secureUrl={secureUrl}
        />
      ),
    },
    {
      id: 'deletion-scheduled',
      group: 'security',
      label: 'Account deletion requested',
      subject: emailSubject('deletionScheduled', { ...base, date }),
      element: <DeletionScheduledEmail {...base} date={date} cancelUrl={`${SITE}/keep`} />,
    },
    {
      id: 'account-deleted',
      group: 'security',
      label: 'Account deleted',
      subject: emailSubject('accountDeleted', base),
      element: <AccountDeletedEmail {...base} />,
    },
    {
      id: 'receipt',
      group: 'billing',
      label: 'Payment received',
      subject: emailSubject('receipt', base),
      element: (
        <ReceiptEmail
          {...base}
          items={[
            { label: plan, amount: 'AED 19.00' },
            { label: pick('VAT (5%)', 'ضريبة القيمة المضافة (5%)'), amount: 'AED 0.95' },
          ]}
          total="AED 19.95"
          date={pick('24 December 2026', '24 ديسمبر 2026')}
          receiptNumber="R-1042"
          paidWith={pick('Visa ending 4242', 'فيزا تنتهي بـ 4242')}
          receiptUrl={`${SITE}/receipts/1042`}
        />
      ),
    },
    {
      id: 'payment-failed',
      group: 'billing',
      label: 'Payment declined',
      subject: emailSubject('paymentFailed', base),
      element: (
        <PaymentFailedEmail
          {...base}
          plan={plan}
          amount="AED 19.95"
          billingUrl={`${SITE}/billing`}
        />
      ),
    },
    {
      id: 'trial-ending',
      group: 'billing',
      label: 'Trial ending, plan renewing or cancelled',
      subject: emailSubject('trialEnding', { ...base, date }),
      element: (
        <PlanEmail
          {...base}
          event="trialEnding"
          plan={plan}
          date={date}
          amount="AED 19.95"
          manageUrl={`${SITE}/billing`}
        />
      ),
    },
    {
      id: 'notification',
      group: 'product',
      label: 'Reminder or alert',
      subject: billTitle,
      element: (
        <NotificationEmail
          {...base}
          title={billTitle}
          body={pick(
            'Pay it before Friday to avoid a late fee.',
            'ادفعها قبل يوم الجمعة لتجنب رسوم التأخير.',
          )}
          details={[
            { label: pick('Amount', 'المبلغ'), value: 'AED 410.25' },
            { label: pick('Due', 'تاريخ الاستحقاق'), value: pick('26 December', '26 ديسمبر') },
          ]}
          actionLabel={pick('View bill', 'عرض الفاتورة')}
          actionUrl={`${SITE}/bills/1`}
        />
      ),
    },
    {
      id: 'summary',
      group: 'product',
      label: 'Weekly or monthly summary',
      subject: summaryTitle,
      element: (
        <SummaryEmail
          {...base}
          title={summaryTitle}
          intro={pick(
            'You spent AED 320 less than in October.',
            'أنفقت أقل من أكتوبر بمقدار 320 درهمًا.',
          )}
          items={[
            { label: pick('Groceries', 'البقالة'), amount: 'AED 1,240.00' },
            { label: pick('Transport', 'المواصلات'), amount: 'AED 385.50' },
            { label: pick('Bills', 'الفواتير'), amount: 'AED 910.25' },
          ]}
          total={{ label: pick('Total', 'الإجمالي'), amount: 'AED 2,535.75' }}
          actionLabel={pick('See the details', 'عرض التفاصيل')}
          actionUrl={`${SITE}/insights`}
          unsubscribeUrl={`${SITE}/unsubscribe`}
        />
      ),
    },
    {
      id: 'data-export',
      group: 'product',
      label: 'Data export ready',
      subject: emailSubject('dataExport', base),
      element: (
        <DataExportEmail {...base} downloadUrl={`${SITE}/export/demo`} availableUntil={date} />
      ),
    },
    {
      id: 'support-received',
      group: 'product',
      label: 'Support request received',
      subject: emailSubject('supportReceived', base),
      element: (
        <SupportReceivedEmail
          {...base}
          reference="S-2087"
          message={pick(
            'I changed phones and my reminders stopped. How do I get them back?',
            'غيّرت هاتفي وتوقفت التذكيرات. كيف أستعيدها؟',
          )}
        />
      ),
    },
    {
      id: 'news',
      group: 'product',
      label: 'Product news',
      subject: newsTitle,
      element: (
        <NewsEmail
          {...base}
          title={newsTitle}
          intro={pick('Two changes you asked for.', 'تغييران طلبتموهما.')}
          items={[
            {
              title: pick('Settings has its own page', 'صفحة مستقلة للإعدادات'),
              body: pick(
                'Everything is in one place, with search at the top.',
                'كل شيء في مكان واحد، مع البحث في الأعلى.',
              ),
            },
            {
              title: pick('Faster start', 'تشغيل أسرع'),
              body: pick(
                'The app opens to your latest data, even offline.',
                'يفتح التطبيق على أحدث بياناتك حتى دون اتصال.',
              ),
            },
          ]}
          actionLabel={pick('Open the app', 'افتح التطبيق')}
          actionUrl={SITE}
          unsubscribeUrl={`${SITE}/unsubscribe`}
        />
      ),
    },
  ];
}
