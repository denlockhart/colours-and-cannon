/** Numerical invariants for Colours & Cannon.
 *
 * Combat and condition stats live on a closed 0–1 scale. Internally they are
 * stored to two decimal places (hundredths of the scale, i.e. whole percentage
 * points). Player-facing cards show a 1–10 figure. Developer views keep the
 * exact stored decimal and the equivalent percentage.
 *
 * Mapping from the stored 0–1 value `v` to the displayed 1–10 number:
 *   displayTen(v) = clamp(round(v × 9) + 1, 1, 10)
 * so 0.00 → 1, 0.50 → 6, 1.00 → 10. The ring fill uses the exact `v`, not the
 * rounded 1–10 figure.
 *
 * Point costs use an integer hundredths ledger. Display rounds a unit price or
 * an independently summed army total *up* to a whole number. Never sum the
 * rounded labels.
 */

export const STAT_MIN = 0
export const STAT_MAX = 1
export const MODEL_VERSION = 'playable-2'
export const RULES_VERSION = '2026-12-23b'
export const ROSTER_VERSION = 'period-2'
export const SCHEMA_VERSION = 2
export const ARMY_BUDGET_HUNDREDTHS = 10000
export const ENTRANCES = ['1', '2', '3', '4']
export const COVER_LEVELS = ['none', 'light', 'medium', 'heavy']

export function clampStat(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return STAT_MIN
  if (n < STAT_MIN) return STAT_MIN
  if (n > STAT_MAX) return STAT_MAX
  return n
}

/** Store a stat as a two-decimal value on the 0–1 scale. */
export function quantizeStat(value) {
  return Math.round(clampStat(value) * 100) / 100
}

export function addStat(value, delta) {
  return quantizeStat(clampStat(value) + Number(delta || 0))
}

/** Whole-number percentage, nearest integer, for developer and rules copy. */
export function displayPercent(value) {
  return Math.round(clampStat(value) * 100)
}

export function formatPercent(value) {
  return displayPercent(value) + '%'
}

/**
 * Player-facing 1–10 figure for a stored 0–1 stat.
 * 0.00 → 1, 0.50 → 6 (round(4.5)+1), 1.00 → 10.
 */
export function displayTen(value) {
  const n = Math.round(clampStat(value) * 9) + 1
  return Math.min(10, Math.max(1, n))
}

export function formatTen(value) {
  return String(displayTen(value))
}

/** Exact ring fill, 0–1, independent of the rounded 1–10 label. */
export function statFill(value) {
  return clampStat(value)
}

/**
 * Colour band for a 0–1 condition.
 * High-is-good stats (morale, energy): 75–100 green, 50–74 yellow, 25–49 red, 0–24 dark red.
 * Casualties invert the scale so a fresh unit is green.
 */
export function statusBand(value, { invert = false } = {}) {
  const pct = displayPercent(invert ? 1 - clampStat(value) : value)
  if (pct >= 75) return 'green'
  if (pct >= 50) return 'yellow'
  if (pct >= 25) return 'red'
  return 'dark-red'
}

export function toHundredths(points) {
  const n = Number(points)
  if (!Number.isFinite(n)) return 0
  return Math.round(n * 100)
}

export function fromHundredths(hundredths) {
  return (Number(hundredths) || 0) / 100
}

/** Round a hundredths total up to a whole point for display. */
export function displayCost(hundredths) {
  const n = Math.max(0, Math.round(Number(hundredths) || 0))
  return Math.ceil(n / 100)
}

export function formatCost(hundredths) {
  return String(displayCost(hundredths))
}

export function clampInt(value, min, max) {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return min
  return Math.min(max, Math.max(min, n))
}
