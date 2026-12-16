export type ClassValue = string | false | null | undefined;

export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}

type VariantSchema = Record<string, Record<string, string>>;

type VariantSelection<S extends VariantSchema> = {
  [K in keyof S]?: keyof S[K] extends 'true' | 'false' ? boolean : keyof S[K];
};

interface CompoundVariant<S extends VariantSchema> {
  readonly when: VariantSelection<S>;
  readonly className: string;
}

export interface VariantsConfig<S extends VariantSchema> {
  readonly base?: string;
  readonly variants: S;
  readonly defaultVariants?: VariantSelection<S>;
  readonly compoundVariants?: readonly CompoundVariant<S>[];
}

export type VariantProps<T> = T extends (props?: infer P) => string
  ? Omit<NonNullable<P>, 'className'>
  : never;

function toVariantKey(value: unknown): string | undefined {
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return undefined;
}

export function variants<S extends VariantSchema>(config: VariantsConfig<S>) {
  return (props?: VariantSelection<S> & { className?: string }): string => {
    const classes: ClassValue[] = [config.base];
    const resolved: Record<string, string | undefined> = {};

    for (const key of Object.keys(config.variants) as (keyof S)[]) {
      const provided = props?.[key];
      const fallback = config.defaultVariants?.[key];
      const value = provided !== undefined ? provided : fallback;
      const strKey = toVariantKey(value);
      resolved[String(key)] = strKey;
      if (strKey !== undefined) {
        classes.push(config.variants[key]?.[strKey]);
      }
    }

    if (config.compoundVariants) {
      for (const compound of config.compoundVariants) {
        const matches = Object.entries(compound.when).every(
          ([k, expected]) => resolved[k] === toVariantKey(expected),
        );
        if (matches) {
          classes.push(compound.className);
        }
      }
    }

    if (props?.className) {
      classes.push(props.className);
    }

    return cx(...classes);
  };
}
