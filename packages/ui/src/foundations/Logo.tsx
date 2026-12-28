import { forwardRef, type HTMLAttributes } from 'react';
import {
  LOGO_DEFAULT_ALT,
  useLogoAssets,
  type BuiltinLogoBrand,
  type LogoVariant,
} from '../lib/logos.js';
import { variants, type VariantProps } from '../lib/variants.js';
import { useTheme } from './ThemeProvider.js';

const logoVariants = variants({
  base: 'sl-logo',
  variants: {
    kind: {
      mark: 'sl-logo--mark',
      lockup: 'sl-logo--lockup',
    },
    /** Height: `sm`, `md` or `lg`. */
    size: {
      sm: 'sl-logo--sm',
      md: 'sl-logo--md',
      lg: 'sl-logo--lg',
    },
    /** Adds padding around the logo for its clear space. */
    clearSpace: {
      true: 'sl-logo--clear-space',
      false: '',
    },
  },
  defaultVariants: {
    kind: 'lockup',
    size: 'md',
    clearSpace: false,
  },
});

export type { BuiltinLogoBrand, LogoVariant };

export interface LogoProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    Omit<VariantProps<typeof logoVariants>, 'kind'> {
  /** Built-in mark from logos/ (silsila, sifr, qadr, sabr, zewar, khabar). */
  readonly brand?: BuiltinLogoBrand;
  /** Custom logo SVG URL for apps with their own mark (e.g. an app outside the family). */
  readonly src?: string;
  /** `lockup` (mark and name), `lockup-on-dark`, `mark` or `mark-ink`. */
  readonly variant?: LogoVariant;
  /** When true and variant="lockup", automatically selects lockup-on-dark in dark/black themes. */
  readonly adaptive?: boolean;
  /** Accessible name for the logo; omit only if decorative is true. */
  readonly label?: string;
  /** Hides the logo from screen readers, when text next to it already names the brand. */
  readonly decorative?: boolean;
}

export const Logo = forwardRef<HTMLSpanElement, LogoProps>(function Logo(
  {
    brand = 'silsila',
    src,
    variant = 'lockup',
    adaptive = true,
    size = 'md',
    clearSpace = false,
    label,
    decorative = false,
    className,
    ...rest
  },
  ref,
) {
  const { resolvedTheme } = useTheme();
  const effectiveVariant: LogoVariant =
    adaptive && variant === 'lockup' && resolvedTheme !== 'light' ? 'lockup-on-dark' : variant;

  // Each brand's logo files load on demand, so apps only ship their own.
  const brandAssets = useLogoAssets(src ? undefined : brand);
  const assetSrc = src ?? brandAssets?.[effectiveVariant];
  const kind = effectiveVariant === 'mark' || effectiveVariant === 'mark-ink' ? 'mark' : 'lockup';
  const alt = decorative ? '' : (label ?? LOGO_DEFAULT_ALT[brand]);

  return (
    <span
      ref={ref}
      className={logoVariants({
        kind,
        size,
        clearSpace,
        ...(className !== undefined ? { className } : {}),
      })}
      role={!assetSrc && !decorative ? 'img' : undefined}
      aria-label={!assetSrc && !decorative ? alt : undefined}
      aria-hidden={!assetSrc && decorative ? true : undefined}
      data-loading={assetSrc ? undefined : true}
      {...rest}
    >
      {assetSrc && (
        <img
          src={assetSrc}
          alt={alt}
          aria-hidden={decorative ? true : undefined}
          className="sl-logo__img"
          decoding="async"
        />
      )}
    </span>
  );
});

Logo.displayName = 'Logo';
