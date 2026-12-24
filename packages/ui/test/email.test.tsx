import { render } from '@react-email/components';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import {
  EMAIL_BRANDS,
  EMAIL_MESSAGES,
  EmailChangedEmail,
  NewSignInEmail,
  NewsEmail,
  NotificationEmail,
  PasswordResetEmail,
  ReceiptEmail,
  SignInCodeEmail,
  SignInLinkEmail,
  WelcomeEmail,
  emailSubject,
  emailTheme,
} from '../src/email/Email.js';

function parse(html: string) {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Email templates', () => {
  it('renders a sign-in code with the brand colours and expiry', async () => {
    const html = await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />);
    const doc = parse(html);
    expect(doc.documentElement.getAttribute('lang')).toBe('en');
    expect(doc.documentElement.getAttribute('dir')).toBe('ltr');
    expect(doc.body.textContent).toContain('Your Sifr sign-in code');
    expect(doc.body.textContent).toContain('482913');
    expect(doc.body.textContent).toContain('It expires in 10 minutes.');
    expect(doc.body.textContent).toContain("If you didn't ask for this");
    expect(html.toLowerCase()).toContain(emailTheme('sifr').canvas.toLowerCase());
  });

  it('writes Arabic right to left with Arabic plurals, keeping the code left to right', async () => {
    const html = await render(
      <SignInCodeEmail brand="qadr" locale="ar" appName="قدر" code="1234" minutes={2} />,
    );
    const doc = parse(html);
    expect(doc.documentElement.getAttribute('dir')).toBe('rtl');
    expect(doc.documentElement.getAttribute('lang')).toBe('ar');
    expect(doc.body.textContent).toContain('رمز الدخول إلى قدر');
    expect(doc.body.textContent).toContain('بعد دقيقتين');
    expect(doc.querySelector('p[dir="ltr"]')?.textContent).toBe('1234');
  });

  it('gives sign-in links a button and the link written out', async () => {
    const url = 'https://example.com/auth?token=abc';
    const doc = parse(await render(<SignInLinkEmail brand="khabar" url={url} />));
    const links = Array.from(doc.querySelectorAll('a')).filter(
      (a) => a.getAttribute('href') === url,
    );
    expect(links.length).toBeGreaterThanOrEqual(2);
    expect(links[0]?.textContent).toBe('Sign in');
    expect(doc.body.textContent).toContain('Sign in to Khabar');
  });

  it('shows the logo when given one, and the app name otherwise', async () => {
    const withLogo = parse(
      await render(
        <WelcomeEmail
          brand="zewar"
          actionUrl="https://example.com"
          logoSrc="https://example.com/icon.png"
          name="Sara"
        >
          Track your gold in one place.
        </WelcomeEmail>,
      ),
    );
    expect(withLogo.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(withLogo.body.textContent).toContain('Zewar');
    expect(withLogo.body.textContent).toContain('Hi Sara,');
    expect(withLogo.body.textContent).toContain('Open Zewar');
    const withoutLogo = parse(
      await render(<WelcomeEmail brand="sabr" actionUrl="https://example.com" />),
    );
    expect(withoutLogo.querySelector('img')).toBeNull();
    expect(withoutLogo.body.textContent).toContain('Sabr');
  });

  it('renders a notification for every brand with no accessibility problems', async () => {
    for (const brand of EMAIL_BRANDS) {
      const html = await render(
        <NotificationEmail
          brand={brand}
          title="Your DEWA bill is due Friday"
          body="AED 410.25 is due on 26 December."
          actionLabel="View bill"
          actionUrl="https://example.com/bills/1"
          footerNote="Silsila Labs, Dubai"
        />,
      );
      const doc = parse(html);
      expect(doc.body.textContent).toContain('View bill');
      document.body.innerHTML = doc.body.innerHTML;
      const results = await axe.run(document.body, {
        rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
      });
      expect(results.violations).toEqual([]);
    }
  });

  it('can be turned into plain text', async () => {
    const text = await render(<SignInCodeEmail brand="silsila" code="777000" />, {
      plainText: true,
    });
    expect(text).toContain('777000');
    expect(text).not.toContain('<');
  });

  it('names the app once when the logo is a lockup', async () => {
    const doc = parse(
      await render(
        <NotificationEmail
          brand="zewar"
          title="Gold rose today"
          body="See the price."
          logoSrc="https://example.com/lockup.png"
          logoType="lockup"
        />,
      ),
    );
    expect(doc.querySelector('img')?.getAttribute('alt')).toBe('Zewar');
  });

  it('shows where a new sign-in came from and how to act on it', async () => {
    const doc = parse(
      await render(
        <NewSignInEmail
          brand="sifr"
          device="Chrome on Windows"
          location="Dubai, United Arab Emirates"
          time="24 December 2026, 2:38 PM"
          secureUrl="https://example.com/security"
        />,
      ),
    );
    const text = doc.body.textContent ?? '';
    for (const part of ['Chrome on Windows', 'Dubai', '2:38 PM', "Wasn't you?"]) {
      expect(text).toContain(part);
    }
    expect(text).not.toContain('IP address');
    expect(doc.querySelector('a[href="https://example.com/security"]')?.textContent).toBe(
      'Secure your account',
    );
  });

  it('leaves out the link when there is no page to secure the account', async () => {
    const doc = parse(
      await render(
        <EmailChangedEmail brand="sabr" oldEmail="a@example.com" newEmail="b@example.com" />,
      ),
    );
    expect(doc.body.textContent).toContain("Wasn't you?");
    expect(doc.querySelector('a')).toBeNull();
  });

  it('says how long a reset link lasts', async () => {
    const props = { brand: 'sifr', url: 'https://example.com/reset' } as const;
    const html = await render(<PasswordResetEmail {...props} minutes={1} />);
    expect(html).toContain('expires in 1 minute.');
    expect(await render(<PasswordResetEmail {...props} />)).not.toContain('expires');
  });

  it('keeps server template placeholders intact, so auth services can fill them in', async () => {
    const html = await render(
      <PasswordResetEmail brand="sifr" url="{{ .ConfirmationURL }}" code="{{ .Token }}" />,
    );
    expect(html).toContain('href="{{ .ConfirmationURL }}"');
    expect(html).toContain('{{ .Token }}');
  });

  it('lists receipt lines with the total, and unsubscribes only from news', async () => {
    const receipt = parse(
      await render(
        <ReceiptEmail
          brand="zewar"
          items={[{ label: 'Plus', amount: 'AED 19.00' }]}
          total="AED 19.95"
          date="24 December 2026"
        />,
      ),
    ).body.textContent;
    expect(receipt).toContain('TotalAED 19.95');
    expect(receipt).not.toContain('Unsubscribe');
    const news = parse(
      await render(
        <NewsEmail
          brand="zewar"
          title="What's new"
          items={[{ title: 'Faster start', body: 'Opens offline.' }]}
          unsubscribeUrl="https://example.com/u"
        />,
      ),
    );
    expect(news.querySelector('a[href="https://example.com/u"]')?.textContent).toBe('Unsubscribe');
  });

  it('gives subjects in both languages, with the date where one is needed', () => {
    expect(emailSubject('passwordReset', { brand: 'sifr' })).toBe('Reset your password');
    expect(emailSubject('newSignIn', { brand: 'sabr', appName: 'صبر', locale: 'ar' })).toContain(
      'صبر',
    );
    expect(emailSubject('trialEnding', { brand: 'sifr', date: '31 December' })).toBe(
      'Your trial ends on 31 December',
    );
  });

  it('uses the same placeholders in English and Arabic', () => {
    const names = (value: unknown) =>
      [...new Set(JSON.stringify(value).match(/\{\w+\}/g) ?? [])]
        .filter((name) => name !== '{count}')
        .sort();
    for (const key of Object.keys(EMAIL_MESSAGES.en) as (keyof typeof EMAIL_MESSAGES.en)[]) {
      expect(names(EMAIL_MESSAGES.ar[key]), key).toEqual(names(EMAIL_MESSAGES.en[key]));
    }
  });

  it('has a dark palette for mail clients that support it', async () => {
    const html = await render(<SignInCodeEmail brand="sabr" code="482913" />);
    expect(html).toContain('prefers-color-scheme:dark');
    expect(html).toContain(emailTheme('sabr', 'dark').canvas);
  });
});
