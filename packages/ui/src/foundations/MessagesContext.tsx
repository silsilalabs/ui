import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  createMessages,
  type CreateMessagesOptions,
  type Locale,
  type MessageCatalog,
  type Messages,
} from '@silsilalabs/messages';

const defaultMessages = createMessages({ locale: 'en' });

const MessagesContext = createContext<Messages>(defaultMessages);

export interface MessagesProviderProps<
  TExtra extends MessageCatalog = Record<never, never>,
> extends CreateMessagesOptions<TExtra> {
  /** A ready `Messages` instance to use as it is. The other options are then ignored. */
  readonly messages?: Messages;
  /** The part of the app that reads these strings. */
  readonly children: ReactNode;
}

export function MessagesProvider<TExtra extends MessageCatalog = Record<never, never>>({
  messages: provided,
  locale,
  app,
  appFull,
  appAr,
  appFullAr,
  overrides,
  children,
}: MessagesProviderProps<TExtra>) {
  const parent = useContext(MessagesContext);

  const value = useMemo<Messages>(() => {
    if (provided) return provided;
    const hasCustomOptions =
      locale !== undefined ||
      app !== undefined ||
      appFull !== undefined ||
      appAr !== undefined ||
      appFullAr !== undefined ||
      overrides !== undefined;

    if (!hasCustomOptions) return parent;

    return parent.extend({
      ...(locale !== undefined ? { locale } : {}),
      ...(app !== undefined ? { app } : {}),
      ...(appFull !== undefined ? { appFull } : {}),
      ...(appAr !== undefined ? { appAr } : {}),
      ...(appFullAr !== undefined ? { appFullAr } : {}),
      ...(overrides !== undefined ? { overrides } : {}),
    });
  }, [provided, parent, locale, app, appFull, appAr, appFullAr, overrides]);

  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

MessagesProvider.displayName = 'MessagesProvider';

export function useMessages(): Messages {
  return useContext(MessagesContext);
}

export { createMessages, type CreateMessagesOptions, type Locale, type Messages };
