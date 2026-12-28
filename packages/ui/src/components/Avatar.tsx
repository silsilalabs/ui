import { forwardRef, useState, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const avatarVariants = variants({
  base: 'sl-avatar',
  variants: {
    size: {
      xs: 'sl-avatar--xs',
      sm: 'sl-avatar--sm',
      md: 'sl-avatar--md',
      lg: 'sl-avatar--lg',
      xl: 'sl-avatar--xl',
    },
    tone: {
      secondary: '',
      primary: 'sl-avatar--primary',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'secondary',
  },
});

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return (parts[0] ?? '?').slice(0, 2).toUpperCase();
  return `${(parts[0] ?? '')[0] ?? ''}${(parts[parts.length - 1] ?? '')[0] ?? ''}`.toUpperCase();
}

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, VariantProps<typeof avatarVariants> {
  /** Person's name. Used as the image's alt text and to make the initials. */
  readonly name: string;
  /** Photo URL. Initials show when it is missing or fails to load. */
  readonly src?: string;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size, tone, className, ...rest },
  ref,
) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(src) && !imgError;

  return (
    <span
      ref={ref}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : name}
      className={avatarVariants({
        ...(size !== undefined ? { size } : {}),
        ...(tone !== undefined ? { tone } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          className="sl-avatar__img"
          decoding="async"
          onError={() => setImgError(true)}
        />
      ) : (
        <span aria-hidden="true">{initialsFrom(name)}</span>
      )}
    </span>
  );
});

Avatar.displayName = 'Avatar';
