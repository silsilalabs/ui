import { Fragment, type ReactNode } from 'react';
import props from './props.generated.json';

interface PropRow {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly default?: string;
  readonly description: string;
  readonly source: 'own' | 'aria';
}

interface ComponentProps {
  readonly file: string;
  readonly description: string;
  readonly props: readonly PropRow[];
  readonly native: readonly string[];
  readonly nativeCount: number;
}

const catalog = props as unknown as Record<string, ComponentProps>;

/** Every component the prop catalogue knows, for coverage checks and the overview. */
export const documentedComponents: readonly string[] = Object.keys(catalog);

const NATIVE_LABELS: Record<string, string> = {
  AnchorHTMLAttributes: '<a>',
  ButtonHTMLAttributes: '<button>',
  FormHTMLAttributes: '<form>',
  HTMLAttributes: 'HTML',
  ImgHTMLAttributes: '<img>',
  InputHTMLAttributes: '<input>',
  LabelHTMLAttributes: '<label>',
  OlHTMLAttributes: '<ol>',
  SVGAttributes: 'SVG',
  TableHTMLAttributes: '<table>',
  TextareaHTMLAttributes: '<textarea>',
};

const cell = {
  padding: '0.5rem 0.75rem',
  borderBlockEnd: '1px solid rgba(128, 128, 128, 0.25)',
  verticalAlign: 'top',
  textAlign: 'start',
} as const;

const code = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: '0.8125rem',
  overflowWrap: 'anywhere',
} as const;

/** Turns `backticks` in a doc comment into code, keeping the rest as text. */
function inline(text: string): ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code key={i} style={code}>
        {part.slice(1, -1)}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Rows({ rows }: { rows: readonly PropRow[] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', inlineSize: '100%', fontSize: '0.875rem' }}>
        <thead>
          <tr>
            <th scope="col" style={cell}>
              Prop
            </th>
            <th scope="col" style={cell}>
              Type
            </th>
            <th scope="col" style={cell}>
              Default
            </th>
            <th scope="col" style={cell}>
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row" style={{ ...cell, fontWeight: 600 }}>
                <code style={code}>{row.name}</code>
                {row.required && (
                  <span style={{ display: 'block', fontWeight: 400, fontSize: '0.75rem' }}>
                    required
                  </span>
                )}
              </th>
              <td style={cell}>
                <code style={code}>{row.type}</code>
              </td>
              <td style={cell}>{row.default ? <code style={code}>{row.default}</code> : '–'}</td>
              <td style={cell}>{row.description ? inline(row.description) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface PropsTableProps {
  /** The component's export name, e.g. `Button`. */
  readonly of: string;
}

/**
 * The props of one component, read from its TypeScript source by
 * `scripts/build-props.mjs`. Props that come from React Aria sit in a fold under the
 * component's own props.
 */
export function PropsTable({ of }: PropsTableProps) {
  const entry = catalog[of];
  if (!entry) {
    throw new Error(`No props for "${of}". Run npm run props --workspace=@silsilalabs/showcase.`);
  }
  const own = entry.props.filter((p) => p.source === 'own');
  const aria = entry.props.filter((p) => p.source === 'aria');
  const native = entry.native.map((n) => NATIVE_LABELS[n] ?? n).filter((n) => n !== 'HTML');
  return (
    <div>
      {own.length > 0 ? (
        <Rows rows={own} />
      ) : (
        <p>
          <code style={code}>{of}</code> has no props of its own.
        </p>
      )}
      {aria.length > 0 && (
        <details style={{ marginBlockStart: '0.75rem' }}>
          <summary>
            {aria.length} more props from React Aria ({aria.filter((p) => p.required).length}{' '}
            required)
          </summary>
          <Rows rows={aria} />
        </details>
      )}
      {entry.nativeCount > 0 && entry.native.length > 0 && (
        <p style={{ fontSize: '0.875rem' }}>
          Also takes the standard React and HTML attributes
          {native.length > 0 ? ` of ${native.join(', ')}` : ''} (such as{' '}
          <code style={code}>id</code>, <code style={code}>aria-*</code> and event handlers), passed
          to the root element.
        </p>
      )}
      <p style={{ fontSize: '0.75rem', opacity: 0.75 }}>
        Source: <code style={code}>{entry.file}</code>
      </p>
    </div>
  );
}
