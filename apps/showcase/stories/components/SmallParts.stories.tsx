import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppWindow, Home, LifeBuoy } from 'lucide-react';
import { CodeBlock, CopyButton, Inline, Kbd, NavLink, Stack, Text } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Small Parts',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`NavLink` is a header link with an active state (`aria-current="page"`); put several in a `<nav aria-label>`. `CodeBlock` shows commands and code left to right in every locale, with a copy button. `CopyButton` copies any text and announces "Copied". `Kbd` shows a key or a shortcut. Use `CodeBlock` for anything a reader will paste; use inline `<code>` for names inside a sentence.',
      },
    },
  },
};

export default meta;

export const HeaderNavigation: StoryObj = {
  render: () => (
    <nav aria-label="Site">
      <Inline gap="1" wrap>
        <NavLink href="#home" active icon={Home}>
          Home
        </NavLink>
        <NavLink href="#apps" icon={AppWindow}>
          Apps
        </NavLink>
        <NavLink href="#support" icon={LifeBuoy}>
          Support
        </NavLink>
        <NavLink href="#blog">Blog</NavLink>
      </Inline>
    </nav>
  ),
};

export const CodeBlocks: StoryObj = {
  render: () => (
    <Stack gap="4" style={{ maxInlineSize: '40rem' }}>
      <CodeBlock code="npm install @silsilalabs/ui" language="bash" />
      <CodeBlock
        title="vite.config.js"
        language="js"
        code={`import { silsilaLocales } from '@silsilalabs/ui/vite-plugin';\n\nexport default { plugins: [react(), silsilaLocales()] };`}
      />
      <CodeBlock
        wrap
        copyable={false}
        code="A long line that wraps instead of scrolling sideways, for logs and messages that are easier to read in full."
      />
    </Stack>
  ),
};

export const KeysAndCopy: StoryObj = {
  render: () => (
    <Stack gap="3">
      <Text>
        Open search with <Kbd keys={['Ctrl', 'K']} />, close it with <Kbd>Esc</Kbd>.
      </Text>
      <Inline gap="2" align="center">
        <Text>Account ending 4821</Text>
        <CopyButton value="AE07 0331 2345 6789 0124 821" label="Copy account number" />
      </Inline>
    </Stack>
  ),
};
