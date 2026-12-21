import lockupOnDark from '../../../logos/khabar-lockup-on-dark.svg';
import lockup from '../../../logos/khabar-lockup.svg';
import markInk from '../../../logos/khabar-mark-ink.svg';
import mark from '../../../logos/khabar.svg';
import type { LogoAssetSet } from '../logos.js';

/** Khabar logo files (proposed mark, pending owner approval). Import this module directly for synchronous (SSR-safe) use. */
export const khabarLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default khabarLogos;
