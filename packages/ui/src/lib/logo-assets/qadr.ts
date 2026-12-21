import lockupOnDark from '../../../logos/qadr-lockup-on-dark.svg';
import lockup from '../../../logos/qadr-lockup.svg';
import markInk from '../../../logos/qadr-mark-ink.svg';
import mark from '../../../logos/qadr.svg';
import type { LogoAssetSet } from '../logos.js';

/** Approved Qadr logo files. Import this module directly for synchronous (SSR-safe) use. */
export const qadrLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default qadrLogos;
