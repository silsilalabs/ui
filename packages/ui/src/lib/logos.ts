import qadrLockupOnDark from '../../logos/qadr-lockup-on-dark.svg';
import qadrLockup from '../../logos/qadr-lockup.svg';
import qadrMarkInk from '../../logos/qadr-mark-ink.svg';
import qadrMark from '../../logos/qadr.svg';
import sabrLockupOnDark from '../../logos/sabr-lockup-on-dark.svg';
import sabrLockup from '../../logos/sabr-lockup.svg';
import sabrMarkInk from '../../logos/sabr-mark-ink.svg';
import sabrMark from '../../logos/sabr.svg';
import silsilaLockupOnDark from '../../logos/silsila-lockup-on-dark.svg';
import silsilaLockup from '../../logos/silsila-lockup.svg';
import silsilaMarkInk from '../../logos/silsila-mark-ink.svg';
import silsilaMark from '../../logos/silsila.svg';

export type BuiltinLogoBrand = 'silsila' | 'sifr' | 'qadr' | 'sabr';
export type LogoVariant = 'mark' | 'mark-ink' | 'lockup' | 'lockup-on-dark';

const qadrAssets: Readonly<Record<LogoVariant, string>> = {
  mark: qadrMark,
  'mark-ink': qadrMarkInk,
  lockup: qadrLockup,
  'lockup-on-dark': qadrLockupOnDark,
};

export const LOGO_ASSETS: Readonly<
  Record<BuiltinLogoBrand, Readonly<Record<LogoVariant, string>>>
> = {
  silsila: {
    mark: silsilaMark,
    'mark-ink': silsilaMarkInk,
    lockup: silsilaLockup,
    'lockup-on-dark': silsilaLockupOnDark,
  },
  sifr: qadrAssets,
  qadr: qadrAssets,
  sabr: {
    mark: sabrMark,
    'mark-ink': sabrMarkInk,
    lockup: sabrLockup,
    'lockup-on-dark': sabrLockupOnDark,
  },
};

export const LOGO_DEFAULT_ALT: Readonly<Record<BuiltinLogoBrand, string>> = {
  silsila: 'Silsila Labs',
  sifr: 'Sifr',
  qadr: 'Qadr',
  sabr: 'Sabr',
};
