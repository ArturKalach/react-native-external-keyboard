/**
 * Cyanotype palette: royal azure paper, white lines, platinum focus, amber marks.
 * Raw values; screens use the semantic `colors` below.
 */
export const palette = {
  azure: '#3454d1',
  azureDeep: '#243a9e',
  azureSoft: '#e7ebfb',
  navy: '#1d2e73',
  ink: '#070707',
  platinum: '#efefef',
  amber: '#ffc233',
  white: '#ffffff',
  gray600: '#4a4a52',
  gray500: '#6e6e78',
  gray400: '#8a8a94',
  gray200: '#d9d9de',
} as const;

/**
 * Semantic roles. Contrast (WCAG 2.x), checked for every text / background pair:
 * - text on `surface.page` / `surface.subtle`: primary 20:1, secondary 8.8:1, accent 9.7:1, disabled 5:1
 * - text on `surface.stage`: onStage 6.3:1, onStageMuted 5:1; on `surface.stageDark`: 12.6:1
 * - non-text on the stage: `border.onStage` 4.3:1, `state.focus` fill 5.5:1, `state.accent` 3.9:1
 */
export const colors = {
  surface: {
    page: palette.white,
    subtle: palette.platinum,
    card: palette.white,
    stage: palette.azure,
    /** Ink veil over the stage, for targets and "unreachable" areas. */
    stageDark: 'rgba(7,7,7,0.5)',
    navy: palette.navy,
    activeSoft: palette.azureSoft,
  },
  text: {
    primary: palette.ink,
    secondary: palette.gray600,
    disabled: palette.gray500,
    accent: palette.azureDeep,
    onStage: palette.white,
    /** Lowest allowed opacity for text on the stage (5:1). */
    onStageMuted: 'rgba(255,255,255,0.85)',
    onDark: palette.white,
    onAmber: palette.ink,
    onAccent: palette.white,
  },
  border: {
    /** Decorative separators only. */
    subtle: palette.gray200,
    /** Control outlines on light surfaces (3.4:1). */
    strong: palette.gray400,
    onStage: 'rgba(255,255,255,0.75)',
    onStageSubtle: 'rgba(255,255,255,0.25)',
  },
  stage: {
    grid: 'rgba(255,255,255,0.2)',
  },
  state: {
    /** Fill of a focused tile on the stage; text on it is `text.primary`. */
    focus: palette.platinum,
    focusRing: palette.white,
    focusRingOuter: palette.ink,
    /** Press, redirect, and order marks. Non-text on the stage; text on it is `text.onAmber`. */
    accent: palette.amber,
    active: palette.azure,
    inactive: palette.gray500,
  },
} as const;
