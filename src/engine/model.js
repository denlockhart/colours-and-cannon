/** First playable numerical model.
 *
 * These coefficients make a complete battle resolvable. They are versioned as
 * `playable-3` and labelled as the working model for this companion. Designer
 * balance review can revise them later without changing the 0–1 scale, the two
 * fire orders, or the absence of shot tracking.
 *
 * Movement allowances use period drill cadences as ratios, then map those
 * ratios onto table inches. Primary sources:
 * - Dundas, Rules and Regulations for the Formations, Field-Exercise, and
 *   Movements of His Majesty's Forces (1792): Ordinary Time 75 paces/min,
 *   Quick Time 108, Quickest 120.
 * - Règlement concernant l'exercice et les manœuvres de l'infanterie,
 *   1 August 1791: pas ordinaire 76/min, pas accéléré 100, pas de charge 120.
 * - Casey, Infantry Tactics (1862): common time 90 steps/min, quick time 110,
 *   double-quick 165.
 * Fast Move keeps the Standard Move allowance and spends less battle time,
 * matching the published rule that Fast Move covers the same distance faster.
 */

import { quantizeStat } from './numbers.js'

export const MODEL = {
  version: 'playable-3',
  marchWaitMinutes: training => Math.round(120 - 60 * training),
  typeBaseInches: {
    artillery: 6,
    foot: 8,
    skirmisher: 10,
    cavalry: 14,
  },
  // Pace ratios from the drill manuals above, applied to Standard Move = 1.
  // March uses a route/column pace (~1.5× ordinary). Charge uses charge pace.
  actionPace: {
    marchMove: 1.5,
    standardMove: 1,
    fastMove: 1,
    charge: 1.5,
  },
  suggested: {
    marchMove: 12,
    standardMove: 8,
    fastMove: 8,
    charge: 12,
  },
  energyCost: {
    marchMove: 0.04,
    standardMove: 0.05,
    fastMove: 0.14,
    rest: 0,
    lightFire: 0.03,
    volleyFire: 0.09,
    charge: 0.10,
    leaderMove: 0,
  },
  rest: {
    morale: 0.18,
    energy: 0.22,
    minutes: 30,
  },
  fire: {
    lightFire: { casualties: 0.06, morale: 0.05, delay: 12, energy: 0.03 },
    volleyFire: { casualties: 0.14, morale: 0.12, delay: 8, energy: 0.09 },
  },
  rangeFalloff: range => Math.exp(-Math.max(0, range) / 24),
  // Unknown or omitted cover is treated as none. Cover still reduces fire.
  coverFactor: { none: 1, light: 0.85, medium: 0.7, heavy: 0.5, unknown: 1 },
  meleeCasualtyScale: 0.16,
  chargeBonus: (energy, intensity) => 0.08 + 0.12 * energy + 0.10 * intensity,
  defensiveFireBonus: distance => Math.min(0.12, Math.max(0, distance) / 120),
  rally: leadership => 0.08 + 0.12 * leadership,
  leadBonus: courage => ({ morale: 0.08, bravery: 0.06 + 0.08 * courage }),
  strategize: strategy => ({ factor: 0.88 - 0.06 * strategy, minutes: Math.round(40 + 20 * strategy) }),
  reinforceCasualties: 0.20,
  leaderMoveInches: 18,
  pools: { reserves: 4 },
  starting: {
    energy: { wellRested: 1, marched: 0.78, tired: 0.55 },
    casualties: { minor: 0.08, significant: 0.18, major: 0.32 },
    affected: {
      wellRested: 0, marched: 0.34, tired: 0.67,
      minor: 0.25, significant: 0.5, major: 0.75,
    },
    costDeltaHundredths: {
      wellRested: 0, marched: -40, tired: -80,
      minor: -20, significant: -50, major: -90,
    },
  },
}

export function actionMinutes(kind, distance, unit, strategizeFactor = 1) {
  const training = unit.training
  const energy = unit.energy
  const pace = {
    marchMove: 0.7,
    standardMove: 1.1,
    fastMove: 0.75,
    rest: 0,
    lightFire: 18,
    volleyFire: 22,
    charge: 1.4,
    leaderMove: 0.6,
    rally: 16,
    strategize: 20,
    reinforce: 18,
    lead: 12,
    leave: 8,
  }[kind] ?? 15
  let minutes
  if (kind === 'rest') minutes = MODEL.rest.minutes
  else if (['marchMove', 'standardMove', 'fastMove', 'charge', 'leaderMove'].includes(kind)) {
    minutes = Math.max(6, Math.round((distance || MODEL.suggested[kind] || 8) * pace))
  } else minutes = pace
  const trainingFactor = 1.15 - 0.35 * training
  const energyFactor = 1.35 - 0.35 * energy
  return Math.max(4, Math.round(minutes * trainingFactor * energyFactor * strategizeFactor))
}

export function shootingPower(unit) {
  const remaining = 1 - unit.casualties
  return quantizeStat(unit.ranged * remaining)
}

export function meleePower(unit) {
  const remaining = 1 - unit.casualties
  return quantizeStat(unit.melee * remaining * remaining)
}

export function willingness(unit, { distance, suggested, danger = 0 } = {}) {
  const dist = distance == null ? suggested : distance
  const stretch = suggested ? Math.max(0, dist / suggested - 1) : 0
  const score = 0.42 * unit.morale + 0.28 * unit.intensity + 0.18 * unit.bravery + 0.12 * unit.energy
    - 0.22 * stretch - 0.18 * danger - 0.12 * unit.casualties
  return quantizeStat(score)
}

export function routChance(unit) {
  return quantizeStat(Math.max(0, 0.55 - 0.7 * unit.morale - 0.15 * unit.bravery))
}

/** Whole inches this unit may move with the given order this activation. */
export function moveAllowance(unit, action) {
  if (action === 'leaderMove') return MODEL.leaderMoveInches
  const base = MODEL.typeBaseInches[unit?.type] || MODEL.typeBaseInches.foot
  const pace = MODEL.actionPace[action] || 1
  const training = 0.82 + 0.36 * (unit?.training ?? 0.5)
  const energy = 0.45 + 0.55 * (unit?.energy ?? 1)
  const casualties = 1 - 0.25 * (unit?.casualties ?? 0)
  return Math.max(2, Math.round(base * pace * training * energy * casualties))
}
