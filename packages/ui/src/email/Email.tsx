import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import { createMessages, type Locale, type MessageCatalog } from '@silsilalabs/messages';
import { getNativePalette, nativeTokens, type NativeBrandName } from '@silsilalabs/tokens/native';
import type { CSSProperties, ReactNode } from 'react';

/**
 * Email templates per brand, built on React Email. Render them on the server with
 * `render()` from `@react-email/components` (an optional peer dependency):
 *
 *   const html = await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />);
 *
 * Colours are the brand's token values as hex, since mail clients can't read CSS
 * variables. Built-in strings come from `@silsilalabs/messages` in English or Arabic.
 */

export type EmailBrand = 'silsila' | 'sifr' | 'qadr' | 'zewar' | 'khabar' | 'sabr';

export const EMAIL_BRANDS: readonly EmailBrand[] = [
  'silsila',
  'sifr',
  'qadr',
  'zewar',
  'khabar',
  'sabr',
];

const BRAND_NAMES: Readonly<Record<EmailBrand, string>> = {
  silsila: 'Silsila Labs',
  sifr: 'Sifr',
  qadr: 'Qadr',
  zewar: 'Zewar',
  khabar: 'Khabar',
  sabr: 'Sabr',
};

const PALETTE_BRAND: Readonly<Record<EmailBrand, NativeBrandName>> = {
  silsila: 'neutral',
  sifr: 'sifr',
  qadr: 'qadr',
  zewar: 'zewar',
  khabar: 'khabar',
  sabr: 'sabr',
};

// Mail clients ignore web fonts more often than not, so ask for system fonts first.
const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, "Noto Sans Arabic", Tahoma, Arial, sans-serif';
const MONO_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/**
 * Email strings live here rather than in the shared catalog, so apps that never send
 * email don't ship them. Override any of them with your own `appName` or copy.
 */
const EMAIL_EN = {
  'email.signInCodeTitle': 'Your {app} sign-in code',
  'email.signInCodeBody': 'Enter this code to sign in to {app}.',
  'email.codeExpires': {
    one: 'It expires in {count} minute.',
    other: 'It expires in {count} minutes.',
  },
  'email.signInLinkBody': 'Press the button to sign in to {app}. The link works once.',
  'email.ignoreIfNotYou': "If you didn't ask for this, you can ignore this email.",
  'email.welcomeTitle': 'Welcome to {app}',
  'email.welcomeGreeting': 'Hi {name},',
  'email.openApp': 'Open {app}',
  'email.buttonFallback': "If the button doesn't work, copy this link into your browser:",
  'email.sentBy': 'Sent by {appFull}',
} as const satisfies MessageCatalog;

const EMAIL_AR: Record<keyof typeof EMAIL_EN, MessageCatalog[string]> = {
  'email.signInCodeTitle': 'رمز الدخول إلى {app}',
  'email.signInCodeBody': 'أدخل هذا الرمز لتسجيل الدخول إلى {app}.',
  'email.codeExpires': {
    zero: 'تنتهي صلاحيته الآن.',
    one: 'تنتهي صلاحيته بعد دقيقة واحدة.',
    two: 'تنتهي صلاحيته بعد دقيقتين.',
    few: 'تنتهي صلاحيته بعد {count} دقائق.',
    many: 'تنتهي صلاحيته بعد {count} دقيقة.',
    other: 'تنتهي صلاحيته بعد {count} دقيقة.',
  },
  'email.signInLinkBody': 'اضغط على الزر لتسجيل الدخول إلى {app}. يعمل الرابط مرة واحدة.',
  'email.ignoreIfNotYou': 'إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة.',
  'email.welcomeTitle': 'مرحبًا بك في {app}',
  'email.welcomeGreeting': 'مرحبًا {name}،',
  'email.openApp': 'افتح {app}',
  'email.buttonFallback': 'إذا لم يعمل الزر، انسخ هذا الرابط في متصفحك:',
  'email.sentBy': 'أرسلها {appFull}',
};

/** The email strings in English and Arabic, to show or adapt. */
export const EMAIL_MESSAGES = { en: EMAIL_EN, ar: EMAIL_AR } as const;

function emailMessages(locale: Locale | undefined, app?: string) {
  return createMessages<typeof EMAIL_EN>({
    locale: locale ?? 'en',
    ...(app !== undefined ? { app, appFull: app } : {}),
    overrides: { en: EMAIL_EN, ar: EMAIL_AR },
  });
}

export interface EmailBaseProps {
  readonly brand: EmailBrand;
  /** Defaults to `en`. `ar` also sets right-to-left. */
  readonly locale?: Locale;
  /** The app name in the text. Defaults to the brand's name. */
  readonly appName?: string;
  /**
   * A hosted PNG of the brand's icon or lockup (for example `icon-192.png` from
   * `@silsilalabs/ui/icons/<brand>/`, served from your site). Mail clients don't
   * show SVG, so without one the header shows the app name as text.
   */
  readonly logoSrc?: string;
  /** Postal address or other line required in the footer. */
  readonly footerNote?: ReactNode;
}

export interface EmailTheme {
  readonly canvas: string;
  readonly surface: string;
  readonly text: string;
  readonly muted: string;
  readonly line: string;
  readonly primary: string;
  readonly onPrimary: string;
  readonly sunken: string;
  readonly radius: number;
}

/** The brand's light palette as hex values, for building your own email parts. */
export function emailTheme(brand: EmailBrand): EmailTheme {
  const p = getNativePalette(PALETTE_BRAND[brand], 'light');
  return {
    canvas: p.canvas,
    surface: p.surface,
    text: p.text,
    muted: p.muted,
    line: p.line,
    primary: p.primary,
    onPrimary: p.onPrimary,
    sunken: p.sunken,
    radius: nativeTokens.radius.card,
  };
}

function messagesFor(props: EmailBaseProps) {
  return emailMessages(props.locale, props.appName ?? BRAND_NAMES[props.brand]);
}

export interface EmailLayoutProps extends EmailBaseProps {
  /** The line inbox lists show after the subject. */
  readonly preview: string;
  readonly children: ReactNode;
}

/** Page frame: brand header, a white card for the content and a footer. */
export function EmailLayout({ preview, children, ...base }: EmailLayoutProps) {
  const theme = emailTheme(base.brand);
  const m = messagesFor(base);
  const app = base.appName ?? BRAND_NAMES[base.brand];
  const textAlign: CSSProperties['textAlign'] = m.dir === 'rtl' ? 'right' : 'left';
  return (
    <Html lang={m.locale} dir={m.dir}>
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: '32px 0',
          backgroundColor: theme.canvas,
          color: theme.text,
          fontFamily: FONT_STACK,
        }}
      >
        <Container style={{ maxWidth: 560, margin: '0 auto', padding: '0 16px' }}>
          <Section style={{ padding: '0 8px 20px', textAlign }}>
            {base.logoSrc ? (
              <Img src={base.logoSrc} alt={app} height={40} style={{ height: 40, width: 'auto' }} />
            ) : (
              <Text style={{ margin: 0, fontSize: 20, fontWeight: 700, color: theme.primary }}>
                {app}
              </Text>
            )}
          </Section>
          <Section
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.line}`,
              borderRadius: theme.radius,
              padding: '32px 28px',
              textAlign,
            }}
          >
            {children}
          </Section>
          <Section style={{ padding: '20px 8px 0', textAlign }}>
            <Text style={{ margin: 0, fontSize: 12, lineHeight: '18px', color: theme.muted }}>
              {m.t('email.sentBy')}
            </Text>
            {base.footerNote !== undefined && (
              <Text
                style={{ margin: '4px 0 0', fontSize: 12, lineHeight: '18px', color: theme.muted }}
              >
                {base.footerNote}
              </Text>
            )}
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function EmailHeading({
  brand,
  children,
}: {
  readonly brand: EmailBrand;
  readonly children: ReactNode;
}) {
  const theme = emailTheme(brand);
  return (
    <Heading
      as="h1"
      style={{
        margin: '0 0 16px',
        fontSize: 24,
        lineHeight: '32px',
        fontWeight: 700,
        color: theme.text,
      }}
    >
      {children}
    </Heading>
  );
}

export function EmailText({
  brand,
  tone = 'default',
  children,
}: {
  readonly brand: EmailBrand;
  readonly tone?: 'default' | 'muted';
  readonly children: ReactNode;
}) {
  const theme = emailTheme(brand);
  return (
    <Text
      style={{
        margin: '0 0 16px',
        fontSize: tone === 'muted' ? 14 : 16,
        lineHeight: tone === 'muted' ? '22px' : '26px',
        color: tone === 'muted' ? theme.muted : theme.text,
      }}
    >
      {children}
    </Text>
  );
}

/** A brand-coloured button, with the link written out under it for clients that block buttons. */
export function EmailButton({
  brand,
  href,
  children,
  locale,
}: {
  readonly brand: EmailBrand;
  readonly href: string;
  readonly children: ReactNode;
  readonly locale?: Locale | undefined;
}) {
  const theme = emailTheme(brand);
  const m = emailMessages(locale);
  return (
    <>
      <Section style={{ margin: '8px 0 24px' }}>
        <Button
          href={href}
          style={{
            display: 'inline-block',
            backgroundColor: theme.primary,
            color: theme.onPrimary,
            borderRadius: nativeTokens.radius.button,
            padding: '14px 24px',
            fontSize: 16,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          {children}
        </Button>
      </Section>
      <Text style={{ margin: '0 0 4px', fontSize: 13, lineHeight: '20px', color: theme.muted }}>
        {m.t('email.buttonFallback')}
      </Text>
      <Text
        style={{ margin: '0 0 16px', fontSize: 13, lineHeight: '20px', wordBreak: 'break-all' }}
      >
        <Link href={href} style={{ color: theme.primary }}>
          {href}
        </Link>
      </Text>
    </>
  );
}

/** A one-time code in large monospace digits. */
export function EmailCode({ brand, code }: { readonly brand: EmailBrand; readonly code: string }) {
  const theme = emailTheme(brand);
  return (
    <Text
      style={{
        margin: '8px 0 24px',
        padding: '16px 20px',
        backgroundColor: theme.sunken,
        borderRadius: nativeTokens.radius.control,
        fontFamily: MONO_STACK,
        fontSize: 32,
        lineHeight: '40px',
        letterSpacing: 8,
        fontWeight: 700,
        textAlign: 'center',
        color: theme.text,
      }}
      // Codes read left to right in every language.
      dir="ltr"
    >
      {code}
    </Text>
  );
}

export function EmailDivider({ brand }: { readonly brand: EmailBrand }) {
  return (
    <Hr style={{ margin: '24px 0', border: 0, borderTop: `1px solid ${emailTheme(brand).line}` }} />
  );
}

export interface SignInCodeEmailProps extends EmailBaseProps {
  readonly code: string;
  /** Minutes until the code expires. Leave out to say nothing about expiry. */
  readonly minutes?: number;
}

/** A one-time sign-in code. */
export function SignInCodeEmail({ code, minutes, ...base }: SignInCodeEmailProps) {
  const m = messagesFor(base);
  const title = m.t('email.signInCodeTitle');
  return (
    <EmailLayout {...base} preview={`${title}: ${code}`}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{m.t('email.signInCodeBody')}</EmailText>
      <EmailCode brand={base.brand} code={code} />
      {minutes !== undefined && (
        <EmailText brand={base.brand}>{m.t('email.codeExpires', { count: minutes })}</EmailText>
      )}
      <EmailText brand={base.brand} tone="muted">
        {m.t('email.ignoreIfNotYou')}
      </EmailText>
    </EmailLayout>
  );
}

export interface SignInLinkEmailProps extends EmailBaseProps {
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

export interface WelcomeEmailProps extends EmailBaseProps {
  /** Where the button goes, such as the app's home page. */
  readonly actionUrl: string;
  /** The person's first name, for the greeting. */
  readonly name?: string;
  /** Your own welcome copy, under the greeting. */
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
      {children !== undefined && <EmailText brand={base.brand}>{children}</EmailText>}
      <EmailButton brand={base.brand} href={actionUrl} locale={base.locale}>
        {m.t('email.openApp')}
      </EmailButton>
    </EmailLayout>
  );
}

export interface NotificationEmailProps extends EmailBaseProps {
  readonly title: string;
  readonly body: ReactNode;
  /** The inbox preview line. Defaults to the title. */
  readonly preview?: string;
  readonly actionLabel?: string;
  readonly actionUrl?: string;
}

/** A general notice with an optional button, such as a bill reminder or an alert. */
export function NotificationEmail({
  title,
  body,
  preview,
  actionLabel,
  actionUrl,
  ...base
}: NotificationEmailProps) {
  return (
    <EmailLayout {...base} preview={preview ?? title}>
      <EmailHeading brand={base.brand}>{title}</EmailHeading>
      <EmailText brand={base.brand}>{body}</EmailText>
      {actionUrl !== undefined && actionLabel !== undefined && (
        <EmailButton brand={base.brand} href={actionUrl} locale={base.locale}>
          {actionLabel}
        </EmailButton>
      )}
    </EmailLayout>
  );
}
