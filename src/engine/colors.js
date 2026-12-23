/** Army colours and status colours.
 *
 * Army primaries are historically inspired and kept distinct from the status
 * reds used for casualties, low energy and warnings. Status red is #b4332a /
 * #6d1614. Britain uses a wine crimson; the warning red stays brighter.
 *
 * If two chosen armies are too close in hue, the second side receives its
 * alternate shade so the rout bar and unit rings remain distinguishable.
 */

export const STATUS_COLORS = {
  green: '#2f7d4a',
  yellow: '#c4921a',
  red: '#b4332a',
  darkRed: '#6d1614',
  warning: '#8e342b',
}

export const ARMY_COLORS = {
  france: { primary: '#1d4e89', alternate: '#0f2f5c', ink: '#ffffff', name: 'Imperial blue' },
  britain: { primary: '#7a1f2b', alternate: '#4e121b', ink: '#ffffff', name: 'Wine crimson' },
  prussia: { primary: '#1a1f2b', alternate: '#3d4659', ink: '#ffffff', name: 'Prussian black-blue' },
  austria: { primary: '#8a6a12', alternate: '#5c470c', ink: '#ffffff', name: 'Habsburg gold' },
  russia: { primary: '#0f5c45', alternate: '#0a3d2e', ink: '#ffffff', name: 'Imperial green' },
  spain: { primary: '#9a3412', alternate: '#6b240c', ink: '#ffffff', name: 'Bourbon ochre' },
  portugal: { primary: '#166534', alternate: '#14532d', ink: '#ffffff', name: 'Portuguese green' },
  ottoman: { primary: '#0f766e', alternate: '#115e59', ink: '#ffffff', name: 'Ottoman teal' },
  bavaria: { primary: '#3b6ea5', alternate: '#274e78', ink: '#ffffff', name: 'Wittelsbach blue' },
  union: { primary: '#1e3a5f', alternate: '#152a45', ink: '#ffffff', name: 'Union blue' },
  confederacy: { primary: '#4b5563', alternate: '#374151', ink: '#ffffff', name: 'Cadet gray' },
}

const FALLBACK = { primary: '#334155', alternate: '#1e293b', ink: '#ffffff', name: 'Slate' }

export function armyPalette(armyId) {
  return ARMY_COLORS[armyId] || FALLBACK
}

function hexToRgb(hex) {
  const n = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255)
}

function channel(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(channel)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a, b) {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

function hue(hex) {
  const [r, g, b] = hexToRgb(hex)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  if (d === 0) return 0
  let h
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return (h * 60 + 360) % 360
}

function hueDistance(a, b) {
  const d = Math.abs(hue(a) - hue(b))
  return Math.min(d, 360 - d)
}

export function colorsClash(a, b) {
  if (!a || !b) return false
  return hueDistance(a, b) < 28 && Math.abs(relativeLuminance(a) - relativeLuminance(b)) < 0.18
}

/** Resolve display colours for the two seats. Seat ids stay blue/red internally. */
export function resolveSideColors(blueArmyId, redArmyId) {
  const blue = armyPalette(blueArmyId)
  const red = armyPalette(redArmyId)
  let blueColor = blue.primary
  let redColor = red.primary
  if (colorsClash(blueColor, redColor)) redColor = red.alternate
  if (colorsClash(blueColor, redColor)) blueColor = blue.alternate
  return {
    blue: { color: blueColor, ink: contrastRatio(blueColor, '#ffffff') >= 4.5 ? '#ffffff' : '#162636', armyId: blueArmyId },
    red: { color: redColor, ink: contrastRatio(redColor, '#ffffff') >= 4.5 ? '#ffffff' : '#162636', armyId: redArmyId },
  }
}

export function statusRedIsDistinct(armyHex) {
  return contrastRatio(armyHex, STATUS_COLORS.red) >= 1.15
    && hueDistance(armyHex, STATUS_COLORS.red) >= 12
}
