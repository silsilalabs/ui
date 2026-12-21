import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bold, Italic } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ChoiceCard,
  ChoiceCardGroup,
  CodeInput,
  ColorInput,
  CopyButton,
  ErrorBoundary,
  Image,
  InlineCombobox,
  ToggleGroup,
} from '../src/index.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('native props reach the root element', () => {
  it('ChoiceCardGroup and ChoiceCard pass on id, data-* and events', async () => {
    const user = userEvent.setup();
    const onMouseEnter = vi.fn();
    render(
      <ChoiceCardGroup label="Plan" id="plan" data-testid="plan-group" onMouseEnter={onMouseEnter}>
        <ChoiceCard value="monthly" title="Monthly" data-testid="monthly-card" id="monthly" />
        <ChoiceCard value="yearly" title="Yearly" />
      </ChoiceCardGroup>,
    );
    const group = screen.getByTestId('plan-group');
    expect(group).toHaveAttribute('id', 'plan');
    expect(group).toHaveAttribute('role', 'radiogroup');
    const card = screen.getByTestId('monthly-card');
    expect(card).toHaveClass('sl-choice-card');
    // react-aria puts the id on the card's radio input.
    expect(card.querySelector('#monthly')).toHaveAttribute('type', 'radio');
    await user.hover(group);
    expect(onMouseEnter).toHaveBeenCalled();
  });

  it('works for the multiple kind too', () => {
    render(
      <ChoiceCardGroup selectionMode="multiple" label="Extras" data-testid="extras">
        <ChoiceCard value="a" title="A" />
      </ChoiceCardGroup>,
    );
    expect(screen.getByTestId('extras')).toHaveAttribute('role', 'group');
  });

  it('ColorInput passes props to its wrapper', () => {
    render(<ColorInput label="Colour" id="colour-root" data-testid="colour" title="Pick" />);
    const root = screen.getByTestId('colour');
    expect(root).toHaveAttribute('id', 'colour-root');
    expect(root).toHaveAttribute('title', 'Pick');
    expect(root).toHaveClass('sl-color-input');
  });

  it('ToggleGroup passes props to its group', () => {
    render(
      <ToggleGroup
        aria-label="Format"
        selectionMode="multiple"
        data-testid="format"
        id="format"
        items={[
          { id: 'bold', label: 'Bold', icon: Bold, iconOnly: true },
          { id: 'italic', label: 'Italic', icon: Italic, iconOnly: true },
        ]}
      />,
    );
    const group = screen.getByTestId('format');
    expect(group).toHaveAttribute('id', 'format');
    expect(group).toHaveClass('sl-toggle-group');
  });

  it('InlineCombobox passes props to its root', () => {
    render(
      <InlineCombobox
        aria-label="Category"
        data-testid="category"
        id="category"
        options={[{ value: 'food', label: 'Food' }]}
      />,
    );
    const root = screen.getByTestId('category');
    expect(root).toHaveClass('sl-inline-combobox');
    // react-aria puts the id on the combobox input.
    expect(root.querySelector('#category')).toHaveAttribute('role', 'combobox');
  });
});

describe('ColorInput default colour', () => {
  it('starts from the theme primary when no value is given', async () => {
    render(
      <div style={{ ['--sl-primary' as string]: '#123456' }}>
        <ColorInput label="Colour" />
      </div>,
    );
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Colour' })).toHaveValue('#123456'),
    );
  });

  it('keeps an explicit defaultValue', () => {
    render(
      <div style={{ ['--sl-primary' as string]: '#123456' }}>
        <ColorInput label="Colour" defaultValue="#ABCDEF" />
      </div>,
    );
    expect(screen.getByRole('textbox', { name: 'Colour' })).toHaveValue('#ABCDEF');
  });
});

describe('CopyButton', () => {
  function mockClipboard() {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    return writeText;
  }

  it('is a full-size target by default', () => {
    render(<CopyButton value="x" />);
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveClass('sl-button--md');
  });

  it('keeps "Copied" for the --sl-duration-feedback token', async () => {
    const user = userEvent.setup();
    // user-event installs its own clipboard; replace it after setup.
    mockClipboard();
    render(
      <div style={{ ['--sl-duration-feedback' as string]: '60ms' }}>
        <CopyButton value="abc" />
      </div>,
    );
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    // The 2000 ms fallback would outlast waitFor's 1000 ms limit.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument());
  });
});

describe('Image', () => {
  it('renders an image from srcSet alone', () => {
    const { container } = render(
      <Image alt="Kitchen" srcSet="/a.jpg 1x, /a@2x.jpg 2x" ratio="4 / 3" />,
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('srcset', '/a.jpg 1x, /a@2x.jpg 2x');
    expect(img).not.toHaveAttribute('src');
  });
});

describe('ErrorBoundary reset keys', () => {
  it('does not reset an error thrown in the same update that changed the keys', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const onReset = vi.fn();
    function Bomb({ explode }: { explode: boolean }) {
      if (explode) throw new Error('boom');
      return <p>Fine</p>;
    }
    function Harness() {
      const [route, setRoute] = useState('a');
      return (
        <>
          <button type="button" onClick={() => setRoute('b')}>
            Go
          </button>
          <ErrorBoundary
            resetKeys={[route]}
            onReset={onReset}
            fallback={<p role="alert">Broken</p>}
          >
            <Bomb explode={route === 'b'} />
          </ErrorBoundary>
        </>
      );
    }
    render(<Harness />);
    expect(screen.getByText('Fine')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Broken');
    expect(onReset).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('CodeInput', () => {
  it('takes a pasted code with spaces or dashes', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const { container } = render(<CodeInput label="Code" onComplete={onComplete} />);
    const input = container.querySelector('input')!;
    input.focus();
    await user.paste('123 456');
    expect(input).toHaveValue('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
    await user.clear(input);
    await user.paste('12-34-56');
    expect(input).toHaveValue('123456');
  });

  it('runs your onFocus and onBlur and still shows the active box', async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const { container } = render(
      <>
        <CodeInput label="Code" onFocus={onFocus} onBlur={onBlur} />
        <button type="button">Next</button>
      </>,
    );
    await user.click(container.querySelector('input')!);
    expect(onFocus).toHaveBeenCalledOnce();
    expect(container.querySelector('.sl-code-input--focused')).not.toBeNull();
    await user.tab();
    expect(onBlur).toHaveBeenCalledOnce();
    expect(container.querySelector('.sl-code-input--focused')).toBeNull();
  });
});

describe('ref merging', () => {
  it('runs a callback ref cleanup when CopyButton unmounts', () => {
    const cleanup = vi.fn();
    const seen: Array<HTMLButtonElement | null> = [];
    const { unmount } = render(
      <CopyButton
        value="x"
        ref={(node) => {
          seen.push(node);
          return cleanup;
        }}
      />,
    );
    expect(seen[0]).toBeInstanceOf(HTMLButtonElement);
    unmount();
    expect(cleanup).toHaveBeenCalledOnce();
    expect(seen).not.toContain(null);
  });
});
