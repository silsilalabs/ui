import lockupOnDark from '../../../logos/sabr-lockup-on-dark.svg';
import lockup from '../../../logos/sabr-lockup.svg';
import markInk from '../../../logos/sabr-mark-ink.svg';
import mark from '../../../logos/sabr.svg';
import type { LogoAssetSet } from '../logos.js';

/** Approved Sabr logo files. Import this module directly for synchronous (SSR-safe) use. */
export const sabrLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default sabrLogos;
