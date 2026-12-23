/** Starter historical roster for a playable pair of armies.
 *
 * Profiles use the 0–1 stat scale. Costs are stored in hundredths of a point.
 * Values are the starter set for the first playable companion, not a claim of
 * final balance. Skirmishers are an independent unit type, distinct from foot
 * troop regiments. The game is fought at regiment scale.
 */

import { MODEL } from './model.js'
import { toHundredths } from './numbers.js'

export const YEARS = [1805, 1809, 1812, 1815, 1861, 1862, 1863, 1864, 1865]

export const ARMIES = [
  { id: 'france', name: 'France', period: 'napoleonic', years: [1805, 1809, 1812, 1815] },
  { id: 'britain', name: 'Britain', period: 'napoleonic', years: [1809, 1812, 1815] },
  { id: 'union', name: 'United States', period: 'civil-war', years: [1861, 1862, 1863, 1864, 1865] },
  { id: 'confederacy', name: 'Confederate States', period: 'civil-war', years: [1861, 1862, 1863, 1864, 1865] },
]

const unit = (id, army, name, type, years, stats, cost, limit) => ({
  id, army, name, type, years, limit,
  scale: type === 'skirmisher' ? 'independent' : 'regiment',
  costHundredths: toHundredths(cost),
  ...stats,
})

export const UNITS = [
  unit('fr-line', 'france', 'Line Infantry', 'foot', [1805, 1809, 1812, 1815],
    { bravery: 0.62, training: 0.64, intensity: 0.58, ranged: 0.60, melee: 0.63 }, 12.5, 6),
  unit('fr-voltigeur', 'france', 'Voltigeurs', 'skirmisher', [1805, 1809, 1812, 1815],
    { bravery: 0.58, training: 0.72, intensity: 0.70, ranged: 0.66, melee: 0.42 }, 8, 3),
  unit('fr-cuirassier', 'france', 'Cuirassiers', 'cavalry', [1805, 1809, 1812, 1815],
    { bravery: 0.70, training: 0.68, intensity: 0.74, ranged: 0.18, melee: 0.82 }, 16, 2),
  unit('fr-guard-arty', 'france', 'Foot Artillery', 'artillery', [1805, 1809, 1812, 1815],
    { bravery: 0.60, training: 0.70, intensity: 0.50, ranged: 0.84, melee: 0.28 }, 15.5, 2),

  unit('br-line', 'britain', 'Line Infantry', 'foot', [1809, 1812, 1815],
    { bravery: 0.68, training: 0.74, intensity: 0.55, ranged: 0.72, melee: 0.64 }, 13.25, 6),
  unit('br-rifle', 'britain', 'Riflemen', 'skirmisher', [1809, 1812, 1815],
    { bravery: 0.64, training: 0.78, intensity: 0.68, ranged: 0.80, melee: 0.40 }, 8.75, 3),
  unit('br-hvy-cav', 'britain', 'Heavy Cavalry', 'cavalry', [1809, 1812, 1815],
    { bravery: 0.72, training: 0.66, intensity: 0.70, ranged: 0.16, melee: 0.80 }, 16.5, 2),
  unit('br-arty', 'britain', 'Foot Artillery', 'artillery', [1809, 1812, 1815],
    { bravery: 0.62, training: 0.72, intensity: 0.48, ranged: 0.82, melee: 0.26 }, 15.25, 2),

  unit('us-inf', 'union', 'Infantry Regiment', 'foot', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.60, training: 0.58, intensity: 0.56, ranged: 0.64, melee: 0.58 }, 12, 6),
  unit('us-sharp', 'union', 'Sharpshooters', 'skirmisher', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.62, training: 0.70, intensity: 0.66, ranged: 0.78, melee: 0.38 }, 8.5, 3),
  unit('us-cav', 'union', 'Cavalry Regiment', 'cavalry', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.58, training: 0.55, intensity: 0.64, ranged: 0.42, melee: 0.66 }, 14.5, 2),
  unit('us-arty', 'union', 'Field Artillery', 'artillery', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.60, training: 0.62, intensity: 0.46, ranged: 0.80, melee: 0.24 }, 15, 2),

  unit('cs-inf', 'confederacy', 'Infantry Regiment', 'foot', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.66, training: 0.56, intensity: 0.68, ranged: 0.62, melee: 0.64 }, 12.25, 6),
  unit('cs-sharp', 'confederacy', 'Sharpshooters', 'skirmisher', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.64, training: 0.68, intensity: 0.72, ranged: 0.76, melee: 0.40 }, 8.25, 3),
  unit('cs-cav', 'confederacy', 'Cavalry Regiment', 'cavalry', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.64, training: 0.58, intensity: 0.74, ranged: 0.40, melee: 0.70 }, 14.75, 2),
  unit('cs-arty', 'confederacy', 'Field Artillery', 'artillery', [1861, 1862, 1863, 1864, 1865],
    { bravery: 0.58, training: 0.54, intensity: 0.48, ranged: 0.76, melee: 0.22 }, 14.5, 2),
]

export const LEADERS = [
  { id: 'napoleon', army: 'france', name: 'Napoleon Bonaparte', years: [1805, 1809, 1812, 1815], leadership: 0.92, strategy: 0.90, courage: 0.84, costHundredths: toHundredths(14) },
  { id: 'ney', army: 'france', name: 'Michel Ney', years: [1805, 1809, 1812, 1815], leadership: 0.78, strategy: 0.62, courage: 0.90, costHundredths: toHundredths(10) },
  { id: 'davout', army: 'france', name: 'Louis-Nicolas Davout', years: [1805, 1809, 1812], leadership: 0.86, strategy: 0.84, courage: 0.76, costHundredths: toHundredths(11.5) },
  { id: 'soult', army: 'france', name: 'Jean-de-Dieu Soult', years: [1805, 1809, 1812, 1815], leadership: 0.74, strategy: 0.76, courage: 0.70, costHundredths: toHundredths(9.25) },
  { id: 'wellington', army: 'britain', name: 'Duke of Wellington', years: [1809, 1812, 1815], leadership: 0.88, strategy: 0.90, courage: 0.78, costHundredths: toHundredths(13.5) },
  { id: 'picton', army: 'britain', name: 'Thomas Picton', years: [1809, 1812, 1815], leadership: 0.76, strategy: 0.64, courage: 0.86, costHundredths: toHundredths(9.5) },
  { id: 'uxbridge', army: 'britain', name: 'Lord Uxbridge', years: [1815], leadership: 0.74, strategy: 0.70, courage: 0.80, costHundredths: toHundredths(9.75) },
  { id: 'hill', army: 'britain', name: 'Rowland Hill', years: [1809, 1812, 1815], leadership: 0.72, strategy: 0.74, courage: 0.72, costHundredths: toHundredths(9) },
  { id: 'grant', army: 'union', name: 'Ulysses S. Grant', years: [1861, 1862, 1863, 1864, 1865], leadership: 0.86, strategy: 0.84, courage: 0.80, costHundredths: toHundredths(13) },
  { id: 'meade', army: 'union', name: 'George G. Meade', years: [1863, 1864, 1865], leadership: 0.78, strategy: 0.80, courage: 0.70, costHundredths: toHundredths(10.5) },
  { id: 'hancock', army: 'union', name: 'Winfield S. Hancock', years: [1862, 1863, 1864, 1865], leadership: 0.80, strategy: 0.70, courage: 0.86, costHundredths: toHundredths(10.25) },
  { id: 'sherman', army: 'union', name: 'William T. Sherman', years: [1862, 1863, 1864, 1865], leadership: 0.82, strategy: 0.86, courage: 0.76, costHundredths: toHundredths(11.75) },
  { id: 'lee', army: 'confederacy', name: 'Robert E. Lee', years: [1862, 1863, 1864, 1865], leadership: 0.90, strategy: 0.88, courage: 0.82, costHundredths: toHundredths(13.75) },
  { id: 'jackson', army: 'confederacy', name: 'Thomas J. Jackson', years: [1861, 1862, 1863], leadership: 0.84, strategy: 0.80, courage: 0.88, costHundredths: toHundredths(12) },
  { id: 'longstreet', army: 'confederacy', name: 'James Longstreet', years: [1861, 1862, 1863, 1864, 1865], leadership: 0.80, strategy: 0.78, courage: 0.76, costHundredths: toHundredths(10.75) },
  { id: 'stuart', army: 'confederacy', name: 'J. E. B. Stuart', years: [1861, 1862, 1863, 1864], leadership: 0.74, strategy: 0.72, courage: 0.86, costHundredths: toHundredths(9.5) },
]

export const UNIT_TYPES = {
  foot: { id: 'foot', label: 'Foot regiment', scale: 'regiment' },
  skirmisher: { id: 'skirmisher', label: 'Skirmishers', scale: 'independent' },
  cavalry: { id: 'cavalry', label: 'Cavalry regiment', scale: 'regiment' },
  artillery: { id: 'artillery', label: 'Artillery battery', scale: 'regiment' },
}

export function armiesForYear(year) {
  return ARMIES.filter(army => army.years.includes(year))
}

export function unitsFor(armyId, year) {
  return UNITS.filter(unit => unit.army === armyId && unit.years.includes(year))
}

export function leadersFor(armyId, year) {
  return LEADERS.filter(leader => leader.army === armyId && leader.years.includes(year))
}

export function profileById(id) {
  return UNITS.find(unit => unit.id === id) || LEADERS.find(leader => leader.id === id)
}

export function unitCostHundredths(profile, conditions) {
  const energy = MODEL.starting.costDeltaHundredths[conditions.energy] ?? 0
  const casualties = MODEL.starting.costDeltaHundredths[conditions.casualties] ?? 0
  return Math.max(100, profile.costHundredths + energy + casualties)
}

export function emptyArmyDraft(side) {
  return {
    side,
    armyId: null,
    leaders: [],
    units: {},
    conditions: { energy: 'wellRested', casualties: 'minor' },
    confirmed: false,
  }
}

export function countUnits(draft) {
  return Object.values(draft.units || {}).reduce((sum, n) => sum + n, 0)
}

export function armyHundredths(draft) {
  if (!draft?.armyId) return 0
  let total = 0
  for (const leaderId of draft.leaders || []) {
    const leader = LEADERS.find(item => item.id === leaderId)
    if (leader) total += leader.costHundredths
  }
  for (const [unitId, count] of Object.entries(draft.units || {})) {
    const profile = UNITS.find(item => item.id === unitId)
    if (profile && count > 0) total += unitCostHundredths(profile, draft.conditions) * count
  }
  return total
}

export function validateArmy(draft, year) {
  const errors = []
  if (!draft?.armyId) errors.push('Choose an army.')
  const army = ARMIES.find(item => item.id === draft.armyId)
  if (draft.armyId && (!army || !army.years.includes(year))) errors.push('That army is not available in the chosen year.')
  const leaders = draft.leaders || []
  if (leaders.length < 2 || leaders.length > 3) errors.push('Choose 2–3 leaders.')
  const unique = new Set(leaders)
  if (unique.size !== leaders.length) errors.push('Each leader may be chosen only once.')
  for (const id of leaders) {
    const leader = LEADERS.find(item => item.id === id)
    if (!leader || leader.army !== draft.armyId || !leader.years.includes(year)) {
      errors.push('A chosen leader is not available.')
    }
  }
  const available = unitsFor(draft.armyId, year)
  let units = 0
  for (const profile of available) {
    const count = draft.units?.[profile.id] || 0
    if (count < 0) errors.push('Unit counts cannot be negative.')
    if (count > profile.limit) errors.push(`${profile.name} exceeds the historical limit of ${profile.limit}.`)
    units += count
  }
  if (units < 2) errors.push('Take at least two units.')
  const hundredths = armyHundredths(draft)
  if (hundredths > 10000) errors.push('The army exceeds 100 points.')
  if (!['wellRested', 'marched', 'tired'].includes(draft.conditions?.energy)) errors.push('Choose a starting energy condition.')
  if (!['minor', 'significant', 'major'].includes(draft.conditions?.casualties)) errors.push('Choose a starting casualty condition.')
  return { ok: errors.length === 0, errors, hundredths, units }
}

export function expandArmy(draft, year, side) {
  const check = validateArmy(draft, year)
  if (!check.ok) throw Object.assign(new Error(check.errors[0]), { code: 'illegal-army', errors: check.errors })
  const units = []
  const labels = {}
  for (const profile of unitsFor(draft.armyId, year)) {
    const count = draft.units[profile.id] || 0
    for (let i = 1; i <= count; i++) {
      labels[profile.id] = (labels[profile.id] || 0) + 1
      units.push({
        profileId: profile.id,
        label: `${profile.name} ${labels[profile.id]}`,
        type: profile.type,
        scale: profile.scale,
      })
    }
  }
  return {
    side,
    armyId: draft.armyId,
    year,
    conditions: { ...draft.conditions },
    hundredths: check.hundredths,
    leaders: draft.leaders.map(id => ({ profileId: id })),
    units,
    reserves: MODEL.pools.reserves,
    supplies: MODEL.pools.supplies,
  }
}
