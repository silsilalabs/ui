import lockupOnDark from '../../../logos/zewar-lockup-on-dark.svg';
import lockup from '../../../logos/zewar-lockup.svg';
import markInk from '../../../logos/zewar-mark-ink.svg';
import mark from '../../../logos/zewar.svg';
import type { LogoAssetSet } from '../logos.js';

/** Approved Zewar logo files. Import this module directly for synchronous (SSR-safe) use. */
export const zewarLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default zewarLogos;
