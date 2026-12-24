import type { ReactNode } from 'react';
import {
  EmailAmounts,
  EmailButton,
  EmailDetails,
  EmailDivider,
  EmailHeading,
  EmailLayout,
  EmailText,
  messagesFor,
  type EmailAmount,
  type EmailBaseProps,
  type EmailDetail,
} from './parts.js';

/** Amounts and dates come in already formatted, in the person's language and currency. */

export interface ReceiptEmailProps extends EmailBaseProps {
  readonly items: readonly EmailAmount[];
  readonly total: string;
  readonly date: string;
  readonly receiptNumber?: string;
  /** Such as "Visa ending 4242". */
  readonly paidWith?: string;
  /** A page or PDF with the full receipt. */
  readonly receiptUrl?: string;
}

/** Sent after a payment. */
export function ReceiptEmail({
  items,
  total,
  date,
  receiptNumber,
  paidWith,
  receiptUrl,
  ...base
}: ReceiptEmailProps) {
  const m = messagesFor(base);
  const title = m.t('email.receiptTitle');
  const details: EmailDetail[] = [
    { label: m.t('email.detailDate'), value: date },
    ...(receiptNumber !== undefined
      ? [{ label: m.t('email.detailReceipt'), value: receiptNumber }]
      : []),
    ...(paidWith !== undefined ? [{ label: m.t('email.detailPaidWith'), value: paidWith }] : []),
  ];
  return (
    <EmailLayout {...base} preview={`${title}: ${total}`}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{m.t('email.receiptBody')}</EmailText>
      <EmailAmounts
        brand={base.brand}
        locale={base.locale}
        items={items}
        total={{ label: m.t('email.detailTotal'), amount: total }}
      />
      <EmailDetails brand={base.brand} locale={base.locale} items={details} />
      {receiptUrl !== undefined && (
        <EmailButton brand={base.brand} href={receiptUrl} locale={base.locale} showLink={false}>
          {m.t('email.receiptAction')}
        </EmailButton>
      )}
    </EmailLayout>
  );
}

export interface PaymentFailedEmailProps extends EmailBaseProps {
  /** The plan's name, such as "Sifr Plus". */
  readonly plan: string;
  readonly amount: string;
  /** Where to change the card. */
  readonly billingUrl: string;
  /** When you try again or what happens next. Your billing setup decides this. */
  readonly children?: ReactNode;
}

/** Sent when a subscription payment is declined. */
export function PaymentFailedEmail({
  plan,
  amount,
  billingUrl,
  children,
  ...base
}: PaymentFailedEmailProps) {
  const m = messagesFor(base);
  const body = m.t('email.paymentFailedBody', { plan });
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{m.t('email.paymentFailedTitle')}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      <EmailDetails
        brand={base.brand}
        locale={base.locale}
        items={[
          { label: m.t('email.detailPlan'), value: plan },
          { label: m.t('email.detailAmount'), value: amount },
        ]}
      />
      {children !== undefined && <EmailText brand={base.brand}>{children}</EmailText>}
      <EmailButton brand={base.brand} href={billingUrl} locale={base.locale}>
        {m.t('email.paymentFailedAction')}
      </EmailButton>
    </EmailLayout>
  );
}

const PLAN_KEYS = {
  trialEnding: ['email.trialEndingTitle', 'email.trialEndingBody'],
  renewing: ['email.renewingTitle', 'email.renewingBody'],
  cancelled: ['email.planCancelledTitle', 'email.planCancelledBody'],
} as const;

export interface PlanEmailProps extends EmailBaseProps {
  readonly event: keyof typeof PLAN_KEYS;
  /** The plan's name, such as "Sifr Plus". */
  readonly plan: string;
  /** When the trial ends, the plan renews, or a cancelled plan stops working. */
  readonly date: string;
  /** What will be charged, if anything. */
  readonly amount?: string;
  readonly manageUrl: string;
  /** What happens after that date. */
  readonly children?: ReactNode;
}

/** A trial about to end, an upcoming renewal or a cancelled plan. */
export function PlanEmail({
  event,
  plan,
  date,
  amount,
  manageUrl,
  children,
  ...base
}: PlanEmailProps) {
  const m = messagesFor(base);
  const [titleKey, bodyKey] = PLAN_KEYS[event];
  const body = m.t(bodyKey, { plan, date });
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{m.t(titleKey, { date })}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {amount !== undefined && (
        <EmailDetails
          brand={base.brand}
          locale={base.locale}
          items={[
            { label: m.t('email.detailPlan'), value: plan },
            { label: m.t('email.detailAmount'), value: amount },
          ]}
        />
      )}
      {children !== undefined && <EmailText brand={base.brand}>{children}</EmailText>}
      <EmailButton brand={base.brand} href={manageUrl} locale={base.locale} showLink={false}>
        {m.t('email.managePlan')}
      </EmailButton>
    </EmailLayout>
  );
}

export interface DataExportEmailProps extends EmailBaseProps {
  /** Should need a sign-in, since the file holds personal data. */
  readonly downloadUrl: string;
  readonly availableUntil?: string;
}

/** Sent when a data export the person asked for is ready. */
export function DataExportEmail({ downloadUrl, availableUntil, ...base }: DataExportEmailProps) {
  const m = messagesFor(base);
  const body = m.t('email.exportBody');
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{m.t('email.exportTitle')}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {availableUntil !== undefined && (
        <EmailText brand={base.brand}>
          {m.t('email.exportUntil', { date: availableUntil })}
        </EmailText>
      )}
      <EmailButton brand={base.brand} href={downloadUrl} locale={base.locale}>
        {m.t('email.exportAction')}
      </EmailButton>
    </EmailLayout>
  );
}

export interface DeletionScheduledEmailProps extends EmailBaseProps {
  readonly date: string;
  /** Where the person can call the deletion off. */
  readonly cancelUrl: string;
}

/** Sent when an account is set to be deleted after a waiting period. */
export function DeletionScheduledEmail({ date, cancelUrl, ...base }: DeletionScheduledEmailProps) {
  const m = messagesFor(base);
  const body = m.t('email.deletionScheduledBody', { date });
  return (
    <EmailLayout {...base} preview={body} reason={m.t('email.accountReason')}>
      <EmailHeading brand={base.brand}>
        {m.t('email.deletionScheduledTitle', { date })}
      </EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      <EmailButton brand={base.brand} href={cancelUrl} locale={base.locale}>
        {m.t('email.deletionScheduledAction')}
      </EmailButton>
    </EmailLayout>
  );
}

export interface SupportReceivedEmailProps extends EmailBaseProps {
  /** The person's own message, so they can see what was sent. */
  readonly message?: string;
  readonly reference?: string;
}

/** An automatic reply to a support request. */
export function SupportReceivedEmail({ message, reference, ...base }: SupportReceivedEmailProps) {
  const m = messagesFor(base);
  const body = m.t('email.supportBody');
  const details: EmailDetail[] = [
    ...(reference !== undefined ? [{ label: m.t('email.detailReference'), value: reference }] : []),
    ...(message !== undefined ? [{ label: m.t('email.supportYourMessage'), value: message }] : []),
  ];
  return (
    <EmailLayout {...base} preview={body}>
      <EmailHeading brand={base.brand}>{m.t('email.supportTitle')}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {details.length > 0 && (
        <EmailDetails brand={base.brand} locale={base.locale} items={details} />
      )}
    </EmailLayout>
  );
}

export interface SummaryEmailProps extends EmailBaseProps {
  /** Such as "Your week in Sifr". */
  readonly title: string;
  readonly intro?: ReactNode;
  readonly items: readonly EmailAmount[];
  readonly total?: EmailAmount;
  readonly actionLabel: string;
  readonly actionUrl: string;
  /** Recurring emails need a way out. */
  readonly unsubscribeUrl: string;
}

/** A weekly or monthly summary, such as spending by category. */
export function SummaryEmail({
  title,
  intro,
  items,
  total,
  actionLabel,
  actionUrl,
  ...base
}: SummaryEmailProps) {
  return (
    <EmailLayout {...base} preview={title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      {intro !== undefined && <EmailText brand={base.brand}>{intro}</EmailText>}
      <EmailAmounts brand={base.brand} locale={base.locale} items={items} total={total} />
      <EmailButton brand={base.brand} href={actionUrl} locale={base.locale} showLink={false}>
        {actionLabel}
      </EmailButton>
    </EmailLayout>
  );
}

export interface NewsItem {
  readonly title: string;
  readonly body: ReactNode;
}

export interface NewsEmailProps extends EmailBaseProps {
  readonly title: string;
  readonly intro?: ReactNode;
  readonly items: readonly NewsItem[];
  readonly actionLabel?: string;
  readonly actionUrl?: string;
  readonly unsubscribeUrl: string;
}

/** Product news: what's new, in short sections. Only for people who agreed to get it. */
export function NewsEmail({
  title,
  intro,
  items,
  actionLabel,
  actionUrl,
  ...base
}: NewsEmailProps) {
  return (
    <EmailLayout {...base} preview={title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      {intro !== undefined && <EmailText brand={base.brand}>{intro}</EmailText>}
      {items.map((item, index) => (
        <div key={index}>
          <EmailDivider brand={base.brand} />
          <EmailHeading brand={base.brand} level={2}>
            {item.title}
          </EmailHeading>
          <EmailText brand={base.brand}>{item.body}</EmailText>
        </div>
      ))}
      {actionUrl !== undefined && actionLabel !== undefined && (
        <EmailButton brand={base.brand} href={actionUrl} locale={base.locale} showLink={false}>
          {actionLabel}
        </EmailButton>
      )}
    </EmailLayout>
  );
}
