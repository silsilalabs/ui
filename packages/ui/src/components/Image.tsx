import { forwardRef, useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { ImageOff } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt'> {
  /** Required. Use `""` for a purely decorative image. */
  readonly alt: string;
  /** Box shape, such as `16 / 9` or `1`. Reserves space so the page does not jump. */
  readonly ratio?: number | `${number} / ${number}`;
  /** How the image fills the box: crop to fill (`cover`, the default) or show it whole. */
  readonly fit?: 'cover' | 'contain';
  /** Corner style. Defaults to `card`. */
  readonly radius?: 'none' | 'control' | 'card';
  /** Shown if the image fails to load. Defaults to a muted icon. */
  readonly fallback?: ReactNode;
  readonly className?: string;
}

/**
 * Image in a box with a fixed aspect ratio, lazy-loaded by default, with a
 * fallback when it fails to load.
 */
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  {
    alt,
    src,
    srcSet,
    ratio,
    fit = 'cover',
    radius = 'card',
    fallback,
    className,
    style,
    loading = 'lazy',
    decoding = 'async',
    onError,
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src, srcSet]);
  const frameStyle = ratio !== undefined ? { aspectRatio: String(ratio) } : undefined;
  return (
    <span
      className={cx(
        'sl-image',
        `sl-image--radius-${radius}`,
        failed && 'sl-image--failed',
        className,
      )}
      style={{ ...frameStyle, ...style }}
    >
      {failed || (!src && !srcSet) ? (
        <span className="sl-image__fallback" {...(alt ? { role: 'img', 'aria-label': alt } : {})}>
          {fallback ?? <Icon icon={ImageOff} size="md" />}
        </span>
      ) : (
        <img
          ref={ref}
          {...(src ? { src } : {})}
          {...(srcSet ? { srcSet } : {})}
          alt={alt}
          loading={loading}
          decoding={decoding}
          className={cx('sl-image__img', `sl-image__img--${fit}`)}
          onError={(event) => {
            setFailed(true);
            onError?.(event);
          }}
          {...rest}
        />
      )}
    </span>
  );
});

Image.displayName = 'Image';
