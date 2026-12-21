import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { CopyButton } from './CopyButton.js';

export interface CodeBlockProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'title' | 'onCopy'
> {
  /** The code, shown exactly as given. */
  readonly code: string;
  /** Language name, shown in the header and used as a data attribute for highlighters. */
  readonly language?: string;
  /** Optional title, such as a file name. */
  readonly title?: ReactNode;
  /** Show a copy button. Defaults to `true`. */
  readonly copyable?: boolean;
  /** Wrap long lines instead of scrolling sideways. */
  readonly wrap?: boolean;
  /** Called after the code is copied. */
  readonly onCopy?: (code: string) => void;
}

/**
 * Monospace block for commands and code, with a copy button. Code always reads
 * left to right, also in Arabic pages.
 */
export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(
  { code, language, title, copyable = true, wrap = false, onCopy, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const name = typeof title === 'string' ? title : (language ?? t('a11y.code'));
  const hasHeader = title !== undefined || language !== undefined || copyable;
  return (
    <figure
      ref={ref}
      className={cx('sl-code-block', wrap && 'sl-code-block--wrap', className)}
      {...rest}
    >
      {hasHeader && (
        <figcaption className="sl-code-block__header">
          <span className="sl-code-block__title">{title ?? language ?? ''}</span>
          {copyable && (
            <CopyButton
              value={code}
              label={`${t('action.copy')} ${name}`}
              {...(onCopy !== undefined ? { onCopy } : {})}
            />
          )}
        </figcaption>
      )}
      <pre className="sl-code-block__pre" dir="ltr" tabIndex={0} aria-label={name}>
        <code {...(language !== undefined ? { 'data-language': language } : {})}>{code}</code>
      </pre>
    </figure>
  );
});

CodeBlock.displayName = 'CodeBlock';
