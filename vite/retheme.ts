import type { Theme } from '../src/theme'

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h *= 60
  return [h, s, l]
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255)) as [number, number, number]
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0')

/**
 * Brand band: the studio's slate + lavender/violet hues (≈195°–300°). Only these rotate, so
 * semantic colors keep their meaning: apricot accent (~20°), amber (~35°), positive green (~140°)
 * and warning pink (~330°) stay as they are in every theme.
 */
const BAND: [number, number] = [195, 300]

/** Rotate one #rgb/#rgba/#rrggbb/#rrggbbaa color. Greys and non-brand hues are left alone. */
export function shiftColor(hex: string, theme: Theme): string {
  let h = hex.slice(1)
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  const alpha = h.length === 8 ? h.slice(6) : ''
  const [hue, sat, light] = rgbToHsl(r, g, b)
  if (sat < 0.08 || light < 0.04 || light > 0.985 || hue < BAND[0] || hue >= BAND[1]) return hex
  const [nr, ng, nb] = hslToRgb((((hue + theme.hueShift) % 360) + 360) % 360, clamp(sat * theme.saturation), light)
  return `#${hex2(nr)}${hex2(ng)}${hex2(nb)}${alpha}`
}

/** Rotate every hex color in a stylesheet / SVG. */
export function retheme(source: string, theme: Theme): string {
  if (!theme.hueShift && theme.saturation === 1) return source
  return source.replace(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g, (m) => shiftColor(m, theme))
}
