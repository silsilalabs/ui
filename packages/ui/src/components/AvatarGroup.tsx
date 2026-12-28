import { forwardRef, type HTMLAttributes } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Avatar, type AvatarProps } from './Avatar.js';

export interface AvatarGroupPerson {
  readonly name: string;
  readonly src?: string;
}

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** People to show, in order. */
  readonly people: readonly AvatarGroupPerson[];
  /** How many avatars to show before a "+N" counter. Defaults to 4. */
  readonly max?: number;
  /** Size of every avatar. Defaults to `sm`. */
  readonly size?: AvatarProps['size'];
  /** Accessible name for the whole group, such as "Household members". */
  readonly label?: string;
}

/** Overlapping avatars with a "+N" counter for the rest. */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { people, max = 4, size = 'sm', label, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const shown = people.slice(0, Math.max(0, max));
  const hidden = people.length - shown.length;
  return (
    <div
      ref={ref}
      role="group"
      {...(label !== undefined ? { 'aria-label': label } : {})}
      className={cx('sl-avatar-group', className)}
      {...rest}
    >
      {shown.map((person, index) => (
        <Avatar
          key={`${person.name}-${index}`}
          name={person.name}
          size={size}
          className="sl-avatar-group__item"
          {...(person.src !== undefined ? { src: person.src } : {})}
        />
      ))}
      {hidden > 0 && (
        <span
          role="img"
          aria-label={t('a11y.moreAvatars', { count: hidden })}
          className={cx(
            'sl-avatar',
            `sl-avatar--${size ?? 'sm'}`,
            'sl-avatar-group__item',
            'sl-avatar-group__more',
          )}
        >
          <span aria-hidden="true">+{hidden}</span>
        </span>
      )}
    </div>
  );
});

AvatarGroup.displayName = 'AvatarGroup';
