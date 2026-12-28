import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';
import type { Locale } from '@silsilalabs/messages';
import { getNativePalette, nativeTokens, type NativeBrandName } from '@silsilalabs/tokens/native';
import type { CSSProperties, ReactNode } from 'react';
import { emailMessages } from './strings.js';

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

export interface EmailBaseProps {
  /** Which app's colours and name to use. */
  readonly brand: EmailBrand;
  /** Defaults to `en`. `ar` also sets right-to-left. */
  readonly locale?: Locale;
  /** The app name in the text. Defaults to the brand's name. */
  readonly appName?: string;
  /**
   * A hosted PNG of the brand's icon (`icon-192.png` from `@silsilalabs/ui/icons/<brand>/`,
   * served from your site). The app name shows beside it, so the header still reads
   * when images are blocked. Mail clients don't show SVG.
   */
  readonly logoSrc?: string;
  /**
   * Set to `lockup` when `logoSrc` already includes the name. Use the on-dark lockup, since
   * the header band is dark. Defaults to `icon`.
   */
  readonly logoType?: 'icon' | 'lockup';
  /** Adds "Need help? Write to …" to the footer. */
  readonly supportEmail?: string;
  /** Adds an unsubscribe link to the footer. Needed on news and summaries, not on account emails. */
  readonly unsubscribeUrl?: string;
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
  /** The header band: the brand icon's tile colour. */
  readonly band: string;
  readonly onBand: string;
  /** A soft brand tint, for one-time codes. */
  readonly tint: string;
  readonly onTint: string;
  readonly warningBg: string;
  readonly warningFg: string;
  readonly radius: number;
}

/** The brand's palette as hex values, for building your own email parts. */
export function emailTheme(brand: EmailBrand, scheme: 'light' | 'dark' = 'light'): EmailTheme {
  const p = getNativePalette(PALETTE_BRAND[brand], scheme);
  const icon = getNativePalette(PALETTE_BRAND[brand], 'light');
  // The studio has no brand tint: its secondary colour is the card's own.
  const tinted = p.secondary !== p.surface;
  return {
    canvas: p.canvas,
    surface: p.surface,
    text: p.text,
    muted: p.muted,
    line: p.line,
    primary: p.primary,
    onPrimary: p.onPrimary,
    sunken: p.sunken,
    band: icon.iconBg,
    onBand: icon.onIcon,
    tint: tinted ? p.secondary : p.sunken,
    onTint: tinted ? p.onSecondary : p.text,
    warningBg: p.warningBg,
    warningFg: p.warningFg,
    radius: nativeTokens.radius.card,
  };
}

/**
 * Inline styles carry the light palette. Clients that support it (Apple Mail, iOS Mail,
 * Outlook for Mac) switch to these in dark mode; the others keep light or adapt it.
 */
function darkStyles(brand: EmailBrand) {
  const d = emailTheme(brand, 'dark');
  const rules = {
    canvas: `background-color:${d.canvas} !important`,
    surface: `background-color:${d.surface} !important;border-color:${d.line} !important`,
    tint: `background-color:${d.tint} !important;color:${d.onTint} !important`,
    text: `color:${d.text} !important`,
    muted: `color:${d.muted} !important`,
    accent: `color:${d.primary} !important`,
    line: `border-color:${d.line} !important`,
    button: `background-color:${d.primary} !important;color:${d.onPrimary} !important`,
    warning: `background-color:${d.warningBg} !important`,
    'warning-text': `color:${d.warningFg} !important`,
  };
  const css = Object.entries(rules)
    .map(([name, rule]) => `.sl-mail-${name}{${rule}}`)
    .join('');
  // React Email also paints the body colour on the cell inside it, which has no class.
  const page = `.sl-mail-canvas>table>tbody>tr>td{${rules.canvas}}`;
  return `:root{color-scheme:light dark;supported-color-schemes:light dark}@media (prefers-color-scheme:dark){${css}${page}}`;
}

export function emailAppName(props: Pick<EmailBaseProps, 'brand' | 'appName'>) {
  return props.appName ?? BRAND_NAMES[props.brand];
}

export function messagesFor(props: Pick<EmailBaseProps, 'brand' | 'appName' | 'locale'>) {
  return emailMessages(props.locale, emailAppName(props));
}

export interface EmailLayoutProps extends EmailBaseProps {
  /** The line inbox lists show after the subject. */
  readonly preview: string;
  /** Why the person got this email, in the footer. */
  readonly reason?: ReactNode;
  /** The email's content, inside the card. */
  readonly children: ReactNode;
}

/** Page frame: brand header, a card for the content and a footer. */
export function EmailLayout({ preview, reason, children, ...base }: EmailLayoutProps) {
  const theme = emailTheme(base.brand);
  const m = messagesFor(base);
  const app = emailAppName(base);
  const rtl = m.dir === 'rtl';
  const textAlign: CSSProperties['textAlign'] = rtl ? 'right' : 'left';
  const footerText: CSSProperties = {
    margin: '0 0 4px',
    fontSize: 12,
    lineHeight: '18px',
    color: theme.muted,
  };
  const lockup = base.logoType === 'lockup';
  const name = (
    <Text
      style={{ margin: 0, fontSize: 18, lineHeight: '36px', fontWeight: 700, color: theme.onBand }}
    >
      {app}
    </Text>
  );
  return (
    <Html lang={m.locale} dir={m.dir}>
      <Head>
        <title>{preview}</title>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <style dangerouslySetInnerHTML={{ __html: darkStyles(base.brand) }} />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        className="sl-mail-canvas"
        style={{
          margin: 0,
          padding: '32px 0',
          backgroundColor: theme.canvas,
          color: theme.text,
          fontFamily: FONT_STACK,
        }}
      >
        <Container style={{ maxWidth: 560, margin: '0 auto', padding: '0 16px' }}>
          <Section
            dir={m.dir}
            className="sl-mail-surface"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.line}`,
              borderRadius: theme.radius,
              // Rounded corners need separate borders on a table.
              borderCollapse: 'separate',
              overflow: 'hidden',
              textAlign,
            }}
          >
            {/* The band is the icon's own tile colour, so the mark sits on it without an edge.
                It keeps that colour in dark mode. */}
            <Section
              dir={m.dir}
              style={{
                backgroundColor: theme.band,
                borderRadius: `${theme.radius - 1}px ${theme.radius - 1}px 0 0`,
                borderCollapse: 'separate',
                padding: base.logoSrc !== undefined && !lockup ? '12px 20px' : '16px 28px',
                textAlign,
              }}
            >
              {base.logoSrc === undefined ? (
                name
              ) : lockup ? (
                <Img
                  src={base.logoSrc}
                  alt={app}
                  height={36}
                  style={{ height: 36, width: 'auto' }}
                />
              ) : (
                <Row>
                  <Column style={{ width: 52, verticalAlign: 'middle' }}>
                    <Img src={base.logoSrc} alt="" width={44} height={44} />
                  </Column>
                  <Column style={{ verticalAlign: 'middle', textAlign }}>{name}</Column>
                </Row>
              )}
            </Section>
            <Section dir={m.dir} style={{ padding: '32px 28px 16px', textAlign }}>
              {children}
            </Section>
          </Section>
          <Section dir={m.dir} style={{ padding: '20px 8px 0', textAlign }}>
            {reason !== undefined && (
              <Text className="sl-mail-muted" style={footerText}>
                {reason}
              </Text>
            )}
            {base.supportEmail !== undefined && (
              <Text className="sl-mail-muted" style={footerText}>
                {m.t('email.needHelp', { email: base.supportEmail })}
              </Text>
            )}
            <Text className="sl-mail-muted" style={footerText}>
              {m.t('email.sentBy')}
            </Text>
            {base.footerNote !== undefined && (
              <Text className="sl-mail-muted" style={footerText}>
                {base.footerNote}
              </Text>
            )}
            {base.unsubscribeUrl !== undefined && (
              <Text className="sl-mail-muted" style={footerText}>
                <Link
                  href={base.unsubscribeUrl}
                  className="sl-mail-muted"
                  style={{ color: theme.muted, textDecoration: 'underline' }}
                >
                  {m.t('email.unsubscribe')}
                </Link>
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
  level = 1,
  children,
}: {
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** 1 for the email's title, 2 for a section. */
  readonly level?: 1 | 2;
  /** The heading text. */
  readonly children: ReactNode;
}) {
  return (
    <Heading
      as={level === 1 ? 'h1' : 'h2'}
      className="sl-mail-text"
      style={{
        margin: level === 1 ? '0 0 16px' : '0 0 8px',
        fontSize: level === 1 ? 24 : 18,
        lineHeight: level === 1 ? '32px' : '26px',
        fontWeight: 700,
        color: emailTheme(brand).text,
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
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** `muted` is smaller grey text, for notes and small print. Defaults to `default`. */
  readonly tone?: 'default' | 'muted';
  /** The paragraph's text. */
  readonly children: ReactNode;
}) {
  const theme = emailTheme(brand);
  const muted = tone === 'muted';
  return (
    <Text
      className={muted ? 'sl-mail-muted' : 'sl-mail-text'}
      style={{
        margin: '0 0 16px',
        fontSize: muted ? 14 : 16,
        lineHeight: muted ? '22px' : '26px',
        color: muted ? theme.muted : theme.text,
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
  showLink = true,
}: {
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** Where the button goes. */
  readonly href: string;
  /** The button's label. */
  readonly children: ReactNode;
  /** Language of the line under the button. Defaults to `en`. */
  readonly locale?: Locale | undefined;
  /** Write the link out under the button. Turn off when the button isn't essential. */
  readonly showLink?: boolean;
}) {
  const theme = emailTheme(brand);
  const m = emailMessages(locale);
  return (
    <>
      <Section style={{ margin: '8px 0 24px' }}>
        <Button
          href={href}
          className="sl-mail-button"
          style={{
            display: 'inline-block',
            backgroundColor: theme.primary,
            color: theme.onPrimary,
            borderRadius: nativeTokens.radius.button,
            padding: '14px 24px',
            fontSize: 16,
            lineHeight: '20px',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          {children}
        </Button>
      </Section>
      {showLink && (
        <>
          <Text
            className="sl-mail-muted"
            style={{ margin: '0 0 4px', fontSize: 13, lineHeight: '20px', color: theme.muted }}
          >
            {m.t('email.buttonFallback')}
          </Text>
          <Text
            style={{ margin: '0 0 16px', fontSize: 13, lineHeight: '20px', wordBreak: 'break-all' }}
          >
            <Link href={href} dir="ltr" className="sl-mail-accent" style={{ color: theme.primary }}>
              {href}
            </Link>
          </Text>
        </>
      )}
    </>
  );
}

/** A one-time code in large monospace digits. */
export function EmailCode({ brand, code }: { readonly brand: EmailBrand; readonly code: string }) {
  const theme = emailTheme(brand);
  return (
    <Text
      className="sl-mail-tint"
      style={{
        margin: '8px 0 24px',
        padding: '16px 12px',
        backgroundColor: theme.tint,
        borderRadius: nativeTokens.radius.control,
        fontFamily: MONO_STACK,
        fontSize: 32,
        lineHeight: '40px',
        letterSpacing: 6,
        fontWeight: 700,
        textAlign: 'center',
        color: theme.onTint,
      }}
      // Codes read left to right in every language.
      dir="ltr"
    >
      {code}
    </Text>
  );
}

export interface EmailDetail {
  readonly label: string;
  readonly value: string;
}

/** Facts as label and value rows, such as the device and place of a sign-in. */
export function EmailDetails({
  brand,
  items,
  locale,
}: {
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** The rows, each with a `label` and a `value`. */
  readonly items: readonly EmailDetail[];
  /** Language, which sets the text alignment for right-to-left. Defaults to `en`. */
  readonly locale?: Locale | undefined;
}) {
  const theme = emailTheme(brand);
  const textAlign = emailMessages(locale).dir === 'rtl' ? 'right' : 'left';
  const cell: CSSProperties = { padding: '10px 0', verticalAlign: 'top', textAlign };
  const text: CSSProperties = { margin: 0, fontSize: 14, lineHeight: '20px' };
  return (
    <Section style={{ margin: '8px 0 24px' }}>
      {items.map((item) => (
        <Row
          key={item.label}
          className="sl-mail-line"
          style={{ borderTop: `1px solid ${theme.line}`, borderCollapse: 'separate' }}
        >
          <Column style={{ ...cell, width: 96 }}>
            <Text className="sl-mail-muted" style={{ ...text, color: theme.muted }}>
              {item.label}
            </Text>
          </Column>
          <Column style={cell}>
            <Text
              className="sl-mail-text"
              style={{ ...text, fontWeight: 600, wordBreak: 'break-word', color: theme.text }}
            >
              {/* Addresses and device names keep their own direction inside Arabic. */}
              <bdi>{item.value}</bdi>
            </Text>
          </Column>
        </Row>
      ))}
    </Section>
  );
}

/** A tinted box for the one thing people must not miss, such as "Wasn't you?". */
export function EmailCallout({
  brand,
  title,
  children,
  actionLabel,
  actionUrl,
}: {
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** The bold first line, such as "Wasn't you?". */
  readonly title: string;
  /** The text under the title. */
  readonly children: ReactNode;
  /** Text of the link under the text. Needs `actionUrl` too. */
  readonly actionLabel?: string | undefined;
  /** Where the link goes. Needs `actionLabel` too. */
  readonly actionUrl?: string | undefined;
}) {
  const theme = emailTheme(brand);
  const text: CSSProperties = { fontSize: 14, lineHeight: '22px', color: theme.warningFg };
  return (
    <Section
      className="sl-mail-warning"
      style={{
        margin: '8px 0 16px',
        padding: '16px 20px',
        backgroundColor: theme.warningBg,
        borderRadius: nativeTokens.radius.control,
        borderCollapse: 'separate',
      }}
    >
      <Text className="sl-mail-warning-text" style={{ ...text, margin: 0, fontWeight: 700 }}>
        {title}
      </Text>
      <Text className="sl-mail-warning-text" style={{ ...text, margin: 0 }}>
        {children}
      </Text>
      {actionUrl !== undefined && actionLabel !== undefined && (
        <Link
          href={actionUrl}
          className="sl-mail-warning-text"
          style={{
            ...text,
            display: 'inline-block',
            padding: '8px 0 4px',
            fontWeight: 700,
            textDecoration: 'underline',
          }}
        >
          {actionLabel}
        </Link>
      )}
    </Section>
  );
}

export interface EmailAmount {
  readonly label: string;
  /** Already formatted, with its currency. */
  readonly amount: string;
}

/** Lines with amounts at the end and an optional total, for receipts and summaries. */
export function EmailAmounts({
  brand,
  items,
  total,
  locale,
}: {
  /** Which app's colours to use. */
  readonly brand: EmailBrand;
  /** The lines, each with a `label` and an already formatted `amount`. */
  readonly items: readonly EmailAmount[];
  /** A bold last line for the total. */
  readonly total?: EmailAmount | undefined;
  /** Language, which sets which side the amounts sit on. Defaults to `en`. */
  readonly locale?: Locale | undefined;
}) {
  const theme = emailTheme(brand);
  const rtl = emailMessages(locale).dir === 'rtl';
  const lines = [
    ...items.map((item) => ({ ...item, strong: false })),
    ...(total !== undefined ? [{ ...total, strong: true }] : []),
  ];
  return (
    <Section style={{ margin: '8px 0 24px' }}>
      {lines.map((line, index) => {
        const text: CSSProperties = {
          margin: 0,
          fontSize: line.strong ? 16 : 14,
          lineHeight: '22px',
          fontWeight: line.strong ? 700 : 400,
          color: theme.text,
        };
        return (
          <Row
            key={index}
            className="sl-mail-line"
            style={{ borderTop: `1px solid ${theme.line}`, borderCollapse: 'separate' }}
          >
            <Column style={{ padding: '10px 0', textAlign: rtl ? 'right' : 'left' }}>
              <Text className="sl-mail-text" style={text}>
                {line.label}
              </Text>
            </Column>
            <Column
              style={{ padding: '10px 0', textAlign: rtl ? 'left' : 'right', whiteSpace: 'nowrap' }}
            >
              <Text
                className="sl-mail-text"
                style={{ ...text, fontVariantNumeric: 'tabular-nums' }}
              >
                <bdi>{line.amount}</bdi>
              </Text>
            </Column>
          </Row>
        );
      })}
    </Section>
  );
}

export function EmailDivider({ brand }: { readonly brand: EmailBrand }) {
  return (
    <Hr
      className="sl-mail-line"
      style={{ margin: '24px 0', border: 0, borderTop: `1px solid ${emailTheme(brand).line}` }}
    />
  );
}
