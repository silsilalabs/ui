import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { BrandName } from '@silsilalabs/tokens';
import { LOGO_ASSETS, LOGO_DEFAULT_ALT, type BuiltinLogoBrand } from '../lib/logos.js';
import { variants, type VariantProps } from '../lib/variants.js';

const appIconVariants = variants({
  base: 'sl-app-icon',
  variants: {
    size: {
      sm: 'sl-app-icon--sm',
      md: 'sl-app-icon--md',
      lg: 'sl-app-icon--lg',
      xl: 'sl-app-icon--xl',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

function isBuiltinLogoBrand(brand: BrandName | 'silsila' | undefined): brand is BuiltinLogoBrand {
  return brand === 'silsila' || brand === 'sifr' || brand === 'qadr' || brand === 'sabr';
}

export interface AppIconProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof appIconVariants> {
  /** Applies the brand's --sl-icon-bg and selects its built-in mark when available. */
  readonly brand?: BrandName | 'silsila';
  /** Custom app icon SVG/image URL (e.g. Zewar or Khabar icon). */
  readonly src?: string;
  readonly label?: string;
  readonly decorative?: boolean;
  readonly children?: ReactNode;
}

export const AppIcon = forwardRef<HTMLSpanElement, AppIconProps>(function AppIcon(
  { brand, src, size = 'md', label, decorative = false, children, className, ...rest },
  ref,
) {
  const builtinSrc =
    !src && !children && isBuiltinLogoBrand(brand) ? LOGO_ASSETS[brand].mark : undefined;
  const imgSrc = src ?? builtinSrc;
  const alt = decorative
    ? ''
    : (label ?? (isBuiltinLogoBrand(brand) ? LOGO_DEFAULT_ALT[brand] : (brand ?? '')));

  return (
    <span
      ref={ref}
      data-brand={brand && brand !== 'silsila' && brand !== 'neutral' ? brand : undefined}
      role={!imgSrc && !decorative && alt ? 'img' : undefined}
      aria-label={!imgSrc && !decorative && alt ? alt : undefined}
      aria-hidden={decorative ? true : undefined}
      className={appIconVariants({
        size,
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={alt}
          aria-hidden={decorative ? true : undefined}
          className="sl-app-icon__img"
          decoding="async"
        />
      ) : (
        children
      )}
    </span>
  );
});

AppIcon.displayName = 'AppIcon';
