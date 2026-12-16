export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface PluralForms {
  readonly zero?: string;
  readonly one?: string;
  readonly two?: string;
  readonly few?: string;
  readonly many?: string;
  readonly other: string;
}

export type MessageValue = string | PluralForms;
export type MessageParams = Readonly<Record<string, string | number>>;
export type MessageCatalog = Readonly<Record<string, MessageValue>>;

export interface LocaleCatalogs<TCatalog extends MessageCatalog = MessageCatalog> {
  readonly en?: Partial<TCatalog>;
  readonly ar?: Partial<TCatalog>;
}

export interface BrandPlaceholders {
  readonly app?: string;
  readonly appFull?: string;
  readonly appAr?: string;
  readonly appFullAr?: string;
}
