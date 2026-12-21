import lockupOnDark from '../../../logos/sifr-lockup-on-dark.svg';
import lockup from '../../../logos/sifr-lockup.svg';
import markInk from '../../../logos/sifr-mark-ink.svg';
import mark from '../../../logos/sifr.svg';
import type { LogoAssetSet } from '../logos.js';

/** Approved Sifr logo files. Import this module directly for synchronous (SSR-safe) use. */
export const sifrLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default sifrLogos;
