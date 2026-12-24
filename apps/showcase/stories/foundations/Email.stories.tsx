import { render } from '@react-email/components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack, Text } from '@silsilalabs/ui';
import { EMAIL_BRANDS, type EmailBrand } from '@silsilalabs/ui/email';
import { emailSamples, type EmailSample } from './emailSamples.js';

const meta: Meta = {
  title: 'Foundations/Email',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Standard emails for every app, from `@silsilalabs/ui/email`, built on React Email. Pick a brand and language in the toolbar; dark mode follows your system, as it does in mail apps. Render one on the server with `render()` from `@react-email/components` (an optional peer dependency), take the subject from `emailSubject()`, and send both with your mail provider. Send security emails for things already done, and keep account emails free of news or offers. For anything without a template, start with `NotificationEmail`, or build on `EmailLayout` with `EmailHeading`, `EmailText`, `EmailButton`, `EmailCode`, `EmailDetails`, `EmailAmounts`, `EmailCallout` and `EmailDivider`. Wording tip: say what happened in the subject, not that something needs attention. Mail clients don't show SVG, so pass `logoSrc` with a hosted PNG such as the brand's `icon-192.png`.",
      },
    },
  },
};

export default meta;

const icons = import.meta.glob<string>('../../../../packages/ui/icons/*/icon-192.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

interface Rendered {
  readonly emails: readonly {
    readonly id: string;
    readonly label: string;
    readonly subject: string;
    readonly html: string;
  }[];
}

function Preview({ emails }: Rendered) {
  return (
    <Stack gap="6">
      {emails.map((email) => (
        <Stack key={email.id} gap="2">
          <Text variant="label" weight="semibold">
            {email.label}
          </Text>
          <Text variant="label" tone="muted">
            {email.subject}
          </Text>
          <iframe
            title={email.label}
            srcDoc={email.html}
            onLoad={(event) => {
              const frame = event.currentTarget;
              const height = frame.contentDocument?.body.scrollHeight;
              if (height) frame.style.blockSize = `${height + 2}px`;
            }}
            style={{
              inlineSize: '100%',
              maxInlineSize: 640,
              blockSize: 560,
              border: '1px solid var(--sl-line)',
              borderRadius: 'var(--sl-radius-card)',
            }}
          />
        </Stack>
      ))}
    </Stack>
  );
}

function story(group: EmailSample['group']): StoryObj<Rendered> {
  return {
    loaders: [
      async ({ globals }) => {
        const brand: EmailBrand =
          EMAIL_BRANDS.find((name) => name === globals['brand']) ?? 'silsila';
        const samples = emailSamples({
          brand,
          locale: globals['locale'] === 'ar' ? 'ar' : 'en',
          supportEmail: 'help@example.com',
          logoSrc: new URL(
            icons[`../../../../packages/ui/icons/${brand}/icon-192.png`] ?? '',
            document.baseURI,
          ).href,
        }).filter((sample) => sample.group === group);
        return {
          emails: await Promise.all(
            samples.map(async ({ element, ...sample }) => ({
              ...sample,
              html: await render(element),
            })),
          ),
        };
      },
    ],
    render: (_args, { loaded }) => <Preview emails={(loaded as Rendered).emails} />,
  };
}

/** Sign-up, sign-in, codes and password reset. */
export const Account = story('account');
/** Notices about changes to an account. */
export const Security = story('security');
/** Receipts, failed payments and plan dates. */
export const Billing = story('billing');
/** Alerts, summaries, exports, support replies and news. */
export const Product = story('product');
