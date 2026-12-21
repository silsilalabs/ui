import lockupOnDark from '../../../logos/khabar-lockup-on-dark.svg';
import lockup from '../../../logos/khabar-lockup.svg';
import markInk from '../../../logos/khabar-mark-ink.svg';
import mark from '../../../logos/khabar.svg';
import type { LogoAssetSet } from '../logos.js';

/**
 * Khabar logo files: a proposed mark pending owner approval. Not loaded automatically;
 * opt in with registerLogoAssets('khabar', khabarLogos).
 */
export const khabarLogos: LogoAssetSet = {
  mark,
  'mark-ink': markInk,
  lockup,
  'lockup-on-dark': lockupOnDark,
};

export default khabarLogos;
