// Generated from tokens.json. Run npm run generate after changes.

export type BrandName = 'neutral' | 'sifr' | 'qadr' | 'zewar' | 'khabar' | 'sabr' | 'future-cobalt' | 'future-terracotta';
export type ThemeMode = 'light' | 'dark' | 'black';
export type WebThemeMode = 'light' | 'dark';
export type Density = 'comfortable' | 'compact';
export type ContrastPreference = 'standard' | 'more';

export const tokens = {
  "version": 2,
  "shared": {
    "highlight": "#F2B843",
    "amber": "#F2B843",
    "fontUi": "Inter, system-ui, \"Segoe UI\", Roboto, \"Noto Sans Arabic\", \"IBM Plex Sans Arabic\", Tahoma, sans-serif",
    "fontMono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    "fontWeight": {
      "regular": 400,
      "medium": 500,
      "semibold": 600,
      "bold": 700
    },
    "radius": {
      "control": 12,
      "card": 16,
      "sheet": 24,
      "pill": 9999
    },
    "space": {
      "1": 4,
      "2": 8,
      "3": 12,
      "4": 16,
      "5": 24,
      "6": 32,
      "7": 48,
      "8": 64
    },
    "type": {
      "display": {
        "size": 32,
        "lineHeight": 36
      },
      "displayLg": {
        "size": 48,
        "lineHeight": 56
      },
      "displayXl": {
        "size": 64,
        "lineHeight": 72
      },
      "title": {
        "size": 24,
        "lineHeight": 30
      },
      "section": {
        "size": 18,
        "lineHeight": 24
      },
      "body": {
        "size": 16,
        "lineHeight": 24
      },
      "label": {
        "size": 14,
        "lineHeight": 20
      },
      "caption": {
        "size": 12,
        "lineHeight": 16
      }
    },
    "zIndex": {
      "base": 0,
      "sticky": 100,
      "dropdown": 200,
      "overlay": 300,
      "modal": 400,
      "popover": 450,
      "toast": 500
    },
    "breakpoints": {
      "phoneMax": 639,
      "tablet": 640,
      "desktop": 1024
    },
    "motion": {
      "duration": {
        "fast": 120,
        "base": 220,
        "slow": 320
      },
      "easing": {
        "standard": "cubic-bezier(0.2, 0, 0, 1)",
        "enter": "cubic-bezier(0.22, 1, 0.36, 1)",
        "exit": "cubic-bezier(0.4, 0, 1, 1)",
        "emphasized": "cubic-bezier(0.32, 0.72, 0, 1)"
      },
      "transitions": {
        "colors": "color var(--sl-duration-fast) var(--sl-ease-standard), background-color var(--sl-duration-fast) var(--sl-ease-standard), border-color var(--sl-duration-fast) var(--sl-ease-standard)",
        "transform": "transform var(--sl-duration-base) var(--sl-ease-emphasized)",
        "opacity": "opacity var(--sl-duration-base) var(--sl-ease-standard)",
        "shadow": "box-shadow var(--sl-duration-base) var(--sl-ease-standard)"
      }
    },
    "touchTarget": {
      "web": 44,
      "android": 48
    }
  },
  "densities": {
    "comfortable": {
      "space": {
        "1": 4,
        "2": 8,
        "3": 12,
        "4": 16,
        "5": 24,
        "6": 32,
        "7": 48,
        "8": 64
      },
      "touchTarget": {
        "coarse": 44,
        "fine": 44
      }
    },
    "compact": {
      "space": {
        "1": 4,
        "2": 6,
        "3": 8,
        "4": 12,
        "5": 16,
        "6": 24,
        "7": 32,
        "8": 48
      },
      "touchTarget": {
        "coarse": 44,
        "fine": 36
      }
    }
  },
  "modes": {
    "light": {
      "canvas": "#FBF7F1",
      "surface": "#FFFFFF",
      "surface-raised": "#FFFFFF",
      "sunken": "#F2ECE4",
      "text": "#251C28",
      "muted": "#5D5261",
      "faint": "#A69AA9",
      "line": "#DED6DF",
      "control-border": "#88788A",
      "scrim": "rgba(23, 19, 26, 0.52)",
      "overlay": "rgba(23, 19, 26, 0.52)",
      "success-bg": "#E4F4E8",
      "success-fg": "#1B623D",
      "success-solid": "#1B623D",
      "on-success": "#FDF8F0",
      "warning-bg": "#FFF0CB",
      "warning-fg": "#79500D",
      "warning-solid": "#8A5608",
      "on-warning": "#FDF8F0",
      "danger-bg": "#FBE4DF",
      "danger-fg": "#9D332E",
      "danger-solid": "#9D332E",
      "on-danger": "#FDF8F0",
      "info-bg": "#EAF2FF",
      "info-fg": "#325A91",
      "info-solid": "#2B568F",
      "on-info": "#FDF8F0",
      "on-status": "#FDF8F0",
      "shadow-sm": "0 1px 2px rgba(37, 28, 40, 0.06)",
      "shadow-md": "0 4px 12px -2px rgba(37, 28, 40, 0.10), 0 2px 4px -2px rgba(37, 28, 40, 0.06)",
      "shadow-lg": "0 12px 28px -6px rgba(37, 28, 40, 0.14), 0 4px 10px -4px rgba(37, 28, 40, 0.08)",
      "shadow-xl": "0 24px 48px -12px rgba(37, 28, 40, 0.22), 0 8px 16px -6px rgba(37, 28, 40, 0.10)",
      "shadow-color": "#251C28"
    },
    "dark": {
      "canvas": "#17131A",
      "surface": "#211B24",
      "surface-raised": "#2A222E",
      "sunken": "#120E14",
      "text": "#F7EFF8",
      "muted": "#BFB3C2",
      "faint": "#5A4F5F",
      "line": "#3B303D",
      "control-border": "#897C8D",
      "scrim": "rgba(10, 8, 12, 0.72)",
      "overlay": "rgba(10, 8, 12, 0.72)",
      "success-bg": "#163625",
      "success-fg": "#A9E0B9",
      "success-solid": "#227449",
      "on-success": "#FDF8F0",
      "warning-bg": "#392D16",
      "warning-fg": "#F8CD74",
      "warning-solid": "#E6A832",
      "on-warning": "#251C28",
      "danger-bg": "#451D21",
      "danger-fg": "#FFB4AC",
      "danger-solid": "#B33F39",
      "on-danger": "#FDF8F0",
      "info-bg": "#192D45",
      "info-fg": "#BAD4FC",
      "info-solid": "#3A6EB0",
      "on-info": "#FDF8F0",
      "on-status": "#17131A",
      "shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(247, 239, 248, 0.06)",
      "shadow-md": "0 6px 16px -2px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(247, 239, 248, 0.08)",
      "shadow-lg": "0 14px 32px -6px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(247, 239, 248, 0.10)",
      "shadow-xl": "0 24px 52px -12px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(247, 239, 248, 0.12)",
      "shadow-color": "#000000"
    },
    "black": {
      "canvas": "#000000",
      "surface": "#0E0E11",
      "surface-raised": "#16161B",
      "sunken": "#18181D",
      "text": "#F7EFF8",
      "muted": "#BFB3C2",
      "faint": "#5A4F5F",
      "line": "#1F1F25",
      "control-border": "#897C8D",
      "scrim": "rgba(0, 0, 0, 0.80)",
      "overlay": "rgba(0, 0, 0, 0.80)",
      "success-bg": "#163625",
      "success-fg": "#A9E0B9",
      "success-solid": "#227449",
      "on-success": "#FDF8F0",
      "warning-bg": "#392D16",
      "warning-fg": "#F8CD74",
      "warning-solid": "#E6A832",
      "on-warning": "#251C28",
      "danger-bg": "#451D21",
      "danger-fg": "#FFB4AC",
      "danger-solid": "#B33F39",
      "on-danger": "#FDF8F0",
      "info-bg": "#192D45",
      "info-fg": "#BAD4FC",
      "info-solid": "#3A6EB0",
      "on-info": "#FDF8F0",
      "on-status": "#17131A",
      "shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(247, 239, 248, 0.06)",
      "shadow-md": "0 6px 16px -2px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(247, 239, 248, 0.08)",
      "shadow-lg": "0 14px 32px -6px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(247, 239, 248, 0.10)",
      "shadow-xl": "0 24px 52px -12px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(247, 239, 248, 0.12)",
      "shadow-color": "#000000"
    }
  },
  "brands": {
    "neutral": {
      "status": "active",
      "light": {
        "icon-bg": "#251C28",
        "on-icon": "#FBF7F1",
        "primary": "#251C28",
        "on-primary": "#FBF7F1",
        "secondary": "#FFFFFF",
        "on-secondary": "#251C28"
      },
      "dark": {
        "icon-bg": "#F7EFF8",
        "on-icon": "#17131A",
        "primary": "#F7EFF8",
        "on-primary": "#17131A",
        "secondary": "#211B24",
        "on-secondary": "#F7EFF8"
      }
    },
    "sifr": {
      "status": "active",
      "light": {
        "icon-bg": "#381442",
        "on-icon": "#FDF8F0",
        "primary": "#54245F",
        "on-primary": "#FDF8F0",
        "secondary": "#EADBED",
        "on-secondary": "#302439"
      },
      "dark": {
        "icon-bg": "#381442",
        "on-icon": "#FDF8F0",
        "primary": "#E3B4EF",
        "on-primary": "#2C1232",
        "secondary": "#3C2743",
        "on-secondary": "#F5E0F8"
      }
    },
    "qadr": {
      "status": "active",
      "light": {
        "icon-bg": "#381442",
        "on-icon": "#FDF8F0",
        "primary": "#54245F",
        "on-primary": "#FDF8F0",
        "secondary": "#EADBED",
        "on-secondary": "#302439"
      },
      "dark": {
        "icon-bg": "#381442",
        "on-icon": "#FDF8F0",
        "primary": "#E3B4EF",
        "on-primary": "#2C1232",
        "secondary": "#3C2743",
        "on-secondary": "#F5E0F8"
      }
    },
    "zewar": {
      "status": "active",
      "light": {
        "icon-bg": "#172D50",
        "on-icon": "#FDF8F0",
        "primary": "#294C80",
        "on-primary": "#FDF8F0",
        "secondary": "#E5ECF7",
        "on-secondary": "#213756"
      },
      "dark": {
        "icon-bg": "#172D50",
        "on-icon": "#FDF8F0",
        "primary": "#AEC9F3",
        "on-primary": "#142540",
        "secondary": "#223957",
        "on-secondary": "#E1EDFF"
      }
    },
    "khabar": {
      "status": "active",
      "light": {
        "icon-bg": "#4C142B",
        "on-icon": "#FDF8F0",
        "primary": "#7C2345",
        "on-primary": "#FDF8F0",
        "secondary": "#F4DCE5",
        "on-secondary": "#431527"
      },
      "dark": {
        "icon-bg": "#4C142B",
        "on-icon": "#FDF8F0",
        "primary": "#F2AFC7",
        "on-primary": "#3B0E20",
        "secondary": "#472030",
        "on-secondary": "#FCE1EB"
      }
    },
    "sabr": {
      "status": "active",
      "light": {
        "icon-bg": "#073D36",
        "on-icon": "#FDF8F0",
        "primary": "#07564D",
        "on-primary": "#FDF8F0",
        "secondary": "#CBECE3",
        "on-secondary": "#082F2A"
      },
      "dark": {
        "icon-bg": "#073D36",
        "on-icon": "#FDF8F0",
        "primary": "#80D9C5",
        "on-primary": "#062D27",
        "secondary": "#193C36",
        "on-secondary": "#CFF4E9"
      }
    },
    "future-cobalt": {
      "status": "reserved",
      "light": {
        "icon-bg": "#1C3868",
        "on-icon": "#FDF8F0",
        "primary": "#284A87",
        "on-primary": "#FDF8F0",
        "secondary": "#DCE7FF",
        "on-secondary": "#192C52"
      },
      "dark": {
        "icon-bg": "#1C3868",
        "on-icon": "#FDF8F0",
        "primary": "#ADC6FF",
        "on-primary": "#132545",
        "secondary": "#22385B",
        "on-secondary": "#DFE9FE"
      }
    },
    "future-terracotta": {
      "status": "reserved",
      "light": {
        "icon-bg": "#682B21",
        "on-icon": "#FDF8F0",
        "primary": "#963E2D",
        "on-primary": "#FDF8F0",
        "secondary": "#F8DDD1",
        "on-secondary": "#50281F"
      },
      "dark": {
        "icon-bg": "#682B21",
        "on-icon": "#FDF8F0",
        "primary": "#F5AA92",
        "on-primary": "#431B14",
        "secondary": "#512B23",
        "on-secondary": "#FBE0D4"
      }
    }
  },
  "charts": {
    "light": [
      "#54245F",
      "#07564D",
      "#294C80",
      "#7C2345",
      "#9A630C",
      "#1B623D",
      "#963E2D",
      "#5D5261"
    ],
    "dark": [
      "#E3B4EF",
      "#80D9C5",
      "#AEC9F3",
      "#F2AFC7",
      "#F2B843",
      "#8ED4A4",
      "#F5AA92",
      "#BFB3C2"
    ]
  }
} as const;

export const chartColors = tokens.charts;

export const breakpoints = tokens.shared.breakpoints;

export function getPalette(brand: BrandName, mode: ThemeMode = 'light') {
  const modeColors = tokens.modes[mode];
  const brandDef = tokens.brands[brand];
  const brandColors = mode === 'light' ? brandDef.light : brandDef.dark;
  return {
    ...modeColors,
    ...brandColors,
    highlight: tokens.shared.highlight,
    'focus-ring': brandColors.primary,
  } as const;
}
