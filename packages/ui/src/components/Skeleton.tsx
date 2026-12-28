import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const skeletonVariants = variants({
  base: 'sl-skeleton',
  variants: {
    variant: {
      text: 'sl-skeleton--text',
      rect: 'sl-skeleton--rect',
      circle: 'sl-skeleton--circle',
    },
  },
  defaultVariants: {
    variant: 'text',
  },
});

export interface SkeletonProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, VariantProps<typeof skeletonVariants> {
  /** Width as a CSS length, or pixels when a number. */
  readonly width?: string | number;
  /** Height as a CSS length, or pixels when a number. */
  readonly height?: string | number;
  /** Number of stacked text lines when variant="text". */
  readonly lines?: number;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { variant = 'text', width, height, lines = 1, style, className, ...rest },
  ref,
) {
  const sizeStyle: CSSProperties = {
    ...style,
    ...(width !== undefined
      ? { inlineSize: typeof width === 'number' ? `${width}px` : width }
      : {}),
    ...(height !== undefined
      ? { blockSize: typeof height === 'number' ? `${height}px` : height }
      : {}),
  };

  if (variant === 'text' && lines > 1) {
    return (
      <span ref={ref} className="sl-skeleton-group" aria-hidden="true" {...rest}>
        {Array.from({ length: lines }, (_, index) => (
          <span
            key={index}
            className={skeletonVariants({
              variant: 'text',
              ...(className !== undefined ? { className } : {}),
            })}
            style={{
              ...sizeStyle,
              ...(index === lines - 1 && width === undefined ? { inlineSize: '68%' } : {}),
            }}
          />
        ))}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      style={sizeStyle}
      className={skeletonVariants({
        variant,
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Skeleton.displayName = 'Skeleton';
