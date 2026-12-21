/** `data-*` attributes, which TypeScript does not allow on prop types by default. */
export type DataAttributes = {
  readonly [attribute: `data-${string}`]: string | number | boolean | undefined;
};
