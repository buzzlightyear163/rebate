// ─────────────────────────────────────────────────────────────────────────────
// THEME — the studio palette is lavender/violet (accent #6843dc, hue ≈ 255°).
// A Vite plugin rotates the brand colors (slate + violet band) in studio.css by `hueShift` degrees and
// scales saturation, so the whole site (gradients, borders, shadows, illustration)
// changes color together. Greys stay grey; warning pink, positive green and apricot keep their meaning.
// ─────────────────────────────────────────────────────────────────────────────
export interface Theme {
  /** Degrees added to the hue of every chromatic color (−180…180). */
  hueShift: number
  /** Saturation multiplier (1 = unchanged, 0.6 = calmer, 1.2 = punchier). */
  saturation: number
}

export const themePresets = {
  lavender: { hueShift: 0, saturation: 1 },
  magenta: { hueShift: 40, saturation: 1 },
  pink: { hueShift: 75, saturation: 1 },
  red: { hueShift: 100, saturation: 0.95 },
  orange: { hueShift: 130, saturation: 1 },
  gold: { hueShift: 150, saturation: 0.9 },
  lime: { hueShift: -165, saturation: 0.85 },
  green: { hueShift: -110, saturation: 0.85 },
  teal: { hueShift: -85, saturation: 0.9 },
  cyan: { hueShift: -65, saturation: 1 },
  blue: { hueShift: -36, saturation: 1 },
} satisfies Record<string, Theme>

export const theme: Theme = themePresets.teal
