import { forwardRef, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel as AriaDisclosurePanel,
  Heading as AriaHeading,
  type Key,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface AccordionItem {
  /** Stable key, used in `expandedKeys`. */
  readonly id: string;
  /** Text of the trigger button. */
  readonly title: ReactNode;
  /** Shown when the item is open. */
  readonly content: ReactNode;
  /** Stops the item from opening or closing. */
  readonly disabled?: boolean;
}

export interface AccordionProps {
  /** Sections, in order. */
  readonly items: readonly AccordionItem[];
  /** Lets more than one section stay open. Defaults to false. */
  readonly allowsMultipleExpanded?: boolean;
  /** Ids of the open sections, when you control them. */
  readonly expandedKeys?: readonly string[];
  /** Ids open at first, when the accordion manages its own state. */
  readonly defaultExpandedKeys?: readonly string[];
  /** Called with the ids of the open sections after each change. */
  readonly onExpandedChange?: (keys: string[]) => void;
  readonly className?: string;
  /** Heading level wrapping each trigger, so it fits the page outline. Defaults to 3. */
  readonly headingLevel?: 2 | 3 | 4 | 5 | 6;
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    items,
    allowsMultipleExpanded = false,
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    className,
    headingLevel = 3,
  },
  ref,
) {
  return (
    <AriaDisclosureGroup
      ref={ref}
      allowsMultipleExpanded={allowsMultipleExpanded}
      {...(expandedKeys !== undefined ? { expandedKeys: new Set<Key>(expandedKeys) } : {})}
      {...(defaultExpandedKeys !== undefined
        ? { defaultExpandedKeys: new Set<Key>(defaultExpandedKeys) }
        : {})}
      {...(onExpandedChange !== undefined
        ? { onExpandedChange: (keys: Set<Key>) => onExpandedChange(Array.from(keys, String)) }
        : {})}
      className={cx('sl-accordion', className)}
    >
      {items.map((item) => (
        <AriaDisclosure
          key={item.id}
          id={item.id}
          isDisabled={Boolean(item.disabled)}
          className="sl-accordion__item"
        >
          <AriaHeading level={headingLevel} className="sl-accordion__heading">
            <AriaButton slot="trigger" className="sl-accordion__trigger">
              <span>{item.title}</span>
              <Icon icon={ChevronDown} size="sm" className="sl-accordion__chevron" />
            </AriaButton>
          </AriaHeading>
          <AriaDisclosurePanel className="sl-accordion__panel">{item.content}</AriaDisclosurePanel>
        </AriaDisclosure>
      ))}
    </AriaDisclosureGroup>
  );
});

Accordion.displayName = 'Accordion';
