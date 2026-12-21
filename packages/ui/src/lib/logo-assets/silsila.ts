import lockupOnDark from '../../../logos/silsila-lockup-on-dark.svg';
import lockup from '../../../logos/silsila-lockup.svg';
import markInk from '../../../logos/silsila-mark-ink.svg';
import mark from '../../../logos/silsila.svg';
import type { LogoAssetSet } from '../logos.js';

/** Approved Silsila logo files. Import this module directly for synchronous (SSR-safe) use. */
export const silsilaLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default silsilaLogos;
