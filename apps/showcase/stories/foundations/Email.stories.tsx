import { render } from '@react-email/components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack, Text } from '@silsilalabs/ui';
import {
  NotificationEmail,
  SignInCodeEmail,
  SignInLinkEmail,
  WelcomeEmail,
} from '@silsilalabs/ui/email';

const meta: Meta = {
  title: 'Foundations/Email',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Email templates per brand from `@silsilalabs/ui/email`, built on React Email. Render one on the server with `render()` from `@react-email/components` (an optional peer dependency) and send the HTML with your mail provider. `SignInCodeEmail`, `SignInLinkEmail`, `WelcomeEmail` and `NotificationEmail` are ready to use; `EmailLayout`, `EmailHeading`, `EmailText`, `EmailButton`, `EmailCode` and `EmailDivider` build your own. Colours are the brand's token values, and built-in text is in English or Arabic. Mail clients don't show SVG, so pass `logoSrc` with a hosted PNG such as the brand's `icon-192.png`.",
      },
    },
  },
};

export default meta;

interface Rendered {
  readonly emails: readonly { readonly label: string; readonly html: string }[];
}

function Preview({ emails }: Rendered) {
  return (
    <Stack gap="6">
      {emails.map((email) => (
        <Stack key={email.label} gap="2">
          <Text variant="label" weight="semibold">
            {email.label}
          </Text>
          <iframe
            title={email.label}
            srcDoc={email.html}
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

export const Templates: StoryObj<Rendered> = {
  loaders: [
    async () => ({
      emails: [
        {
          label: 'Sign-in code (Sifr)',
          html: await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />),
        },
        {
          label: 'Sign-in link (Khabar)',
          html: await render(
            <SignInLinkEmail brand="khabar" url="https://khabar.example/auth/verify?token=demo" />,
          ),
        },
        {
          label: 'Welcome (Zewar)',
          html: await render(
            <WelcomeEmail brand="zewar" name="Sara" actionUrl="https://zewar.example">
              Add your first piece and Zewar keeps its value up to date with the gold price.
            </WelcomeEmail>,
          ),
        },
        {
          label: 'Notification in Arabic (Qadr)',
          html: await render(
            <NotificationEmail
              brand="qadr"
              locale="ar"
              appName="قدر"
              title="فاتورة ديوا مستحقة يوم الجمعة"
              body="المبلغ المستحق ٤١٠٫٢٥ درهم في ٢٦ ديسمبر."
              actionLabel="عرض الفاتورة"
              actionUrl="https://qadr.example/bills/1"
            />,
          ),
        },
      ],
    }),
  ],
  render: (_args, { loaded }) => <Preview emails={(loaded as Rendered).emails} />,
};
