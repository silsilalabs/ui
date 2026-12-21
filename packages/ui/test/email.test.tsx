import { render } from '@react-email/components';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import {
  EMAIL_BRANDS,
  NotificationEmail,
  SignInCodeEmail,
  SignInLinkEmail,
  WelcomeEmail,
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
    expect(withLogo.querySelector('img')?.getAttribute('alt')).toBe('Zewar');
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
});
