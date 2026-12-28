import { forwardRef, useEffect, useMemo, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Search } from 'lucide-react';
import {
  Autocomplete as AriaAutocomplete,
  Collection as AriaCollection,
  Dialog as AriaDialog,
  Header as AriaHeader,
  Input as AriaInput,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  SearchField as AriaSearchField,
  Text as AriaText,
  useFilter,
  type Key,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Kbd } from './Kbd.js';

export interface CommandItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly icon?: LucideIcon;
  /** Group heading, such as "Navigate" or "Create". Items keep their order inside a group. */
  readonly group?: string;
  /** Extra words that should find this item, such as synonyms. */
  readonly keywords?: readonly string[];
  /** Key hint shown at the end, such as `['⌘', 'N']`. Display only. */
  readonly shortcut?: readonly string[];
  readonly disabled?: boolean;
  /** Runs when the item is chosen, before the palette closes. */
  readonly onAction?: () => void;
}

export interface CommandPaletteProps {
  /** Whether the palette is open. */
  readonly open: boolean;
  /** Called when the palette opens or closes: the shortcut, Escape, a click outside, or after an item runs. */
  readonly onOpenChange: (open: boolean) => void;
  /** Commands to list. Items with the same `group` are shown together under its heading. */
  readonly items: readonly CommandItem[];
  /** Called with the chosen item's id, after its own `onAction`. */
  readonly onAction?: (id: string) => void;
  /** Search box placeholder. Defaults to the "Type a command or search" message. */
  readonly placeholder?: string;
  /** Accessible name of the palette. Defaults to the "Command palette" message. */
  readonly 'aria-label'?: string;
  /**
   * Open and close with Cmd+K on Apple devices and Ctrl+K elsewhere. On by default;
   * pass `false` when the app handles its own shortcut.
   */
  readonly shortcut?: boolean;
  /** Shown when nothing matches. Defaults to the "No results" message. */
  readonly emptyState?: ReactNode;
  /** Extra class for the modal element. */
  readonly className?: string;
}

const isApple = () =>
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

/**
 * Search-first list of actions and places, opened with Cmd+K or Ctrl+K. Typing
 * filters by label, description and keywords; arrow keys move and Enter runs the item.
 */
export const CommandPalette = forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    {
      open,
      onOpenChange,
      items,
      onAction,
      placeholder,
      'aria-label': ariaLabel,
      shortcut = true,
      emptyState,
      className,
    },
    ref,
  ) {
    const { t } = useMessages();
    const { contains } = useFilter({ sensitivity: 'base' });

    useEffect(() => {
      if (!shortcut || typeof document === 'undefined') return;
      const onKeyDown = (event: KeyboardEvent) => {
        const modifier = isApple() ? event.metaKey : event.ctrlKey;
        if (modifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          onOpenChange(!open);
        }
      };
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
    }, [shortcut, open, onOpenChange]);

    const sections = useMemo(() => {
      const groups = new Map<string, CommandItem[]>();
      for (const item of items) {
        const key = item.group ?? '';
        const list = groups.get(key) ?? [];
        list.push(item);
        groups.set(key, list);
      }
      return [...groups.entries()].map(([name, groupItems]) => ({
        id: name || '__ungrouped',
        name,
        items: groupItems,
      }));
    }, [items]);

    const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

    const run = (key: Key) => {
      const item = byId.get(String(key));
      if (!item) return;
      item.onAction?.();
      onAction?.(item.id);
      onOpenChange(false);
    };

    // Search matches the label, description and keywords, not only the visible text.
    const filter = (textValue: string, inputValue: string) => contains(textValue, inputValue);

    const disabledKeys = items.filter((item) => item.disabled).map((item) => item.id);

    return (
      <AriaModalOverlay
        isOpen={open}
        onOpenChange={onOpenChange}
        isDismissable
        className="sl-modal-overlay sl-command-palette-overlay"
      >
        <AriaModal ref={ref} className={cx('sl-modal', 'sl-command-palette', className)}>
          <AriaDialog
            className="sl-command-palette__dialog"
            aria-label={ariaLabel ?? t('command.label')}
          >
            <AriaAutocomplete filter={filter}>
              <AriaSearchField
                aria-label={placeholder ?? t('command.placeholder')}
                className="sl-command-palette__search"
                autoFocus
              >
                <Icon icon={Search} size="sm" />
                <AriaInput
                  className="sl-command-palette__input"
                  placeholder={placeholder ?? t('command.placeholder')}
                />
              </AriaSearchField>
              <AriaMenu
                className="sl-command-palette__list"
                items={sections}
                disabledKeys={disabledKeys}
                onAction={run}
                renderEmptyState={() => (
                  <div className="sl-command-palette__empty">
                    {emptyState ?? t('empty.noResults.title')}
                  </div>
                )}
              >
                {(section) => (
                  <AriaMenuSection id={section.id} className="sl-command-palette__section">
                    {section.name && (
                      <AriaHeader className="sl-command-palette__group">{section.name}</AriaHeader>
                    )}
                    <AriaCollection items={section.items}>
                      {(item: CommandItem) => (
                        <AriaMenuItem
                          id={item.id}
                          textValue={[item.label, item.description, ...(item.keywords ?? [])]
                            .filter(Boolean)
                            .join(' ')}
                          className="sl-command-palette__item"
                        >
                          {item.icon && (
                            <span className="sl-command-palette__icon" aria-hidden="true">
                              <Icon icon={item.icon} size="sm" />
                            </span>
                          )}
                          <span className="sl-command-palette__text">
                            <AriaText slot="label">{item.label}</AriaText>
                            {item.description && (
                              <AriaText slot="description" className="sl-command-palette__desc">
                                {item.description}
                              </AriaText>
                            )}
                          </span>
                          {item.shortcut && (
                            <Kbd keys={item.shortcut} className="sl-command-palette__shortcut" />
                          )}
                        </AriaMenuItem>
                      )}
                    </AriaCollection>
                  </AriaMenuSection>
                )}
              </AriaMenu>
            </AriaAutocomplete>
          </AriaDialog>
        </AriaModal>
      </AriaModalOverlay>
    );
  },
);

CommandPalette.displayName = 'CommandPalette';
