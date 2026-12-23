/** Developer-only projection. Never pass this object to a player renderer. */

import { displayPercent } from './numbers.js'
import { armyById } from './roster.js'

export function inspect(state) {
  if (!state) return null
  return {
    battleId: state.battleId,
    name: state.name,
    seed: state.seed,
    rngState: state.rngState,
    revision: state.revision,
    minute: state.minute,
    phase: state.phase,
    viewer: state.viewer,
    passTo: state.passTo,
    winner: state.winner,
    prompt: state.prompt,
    pending: state.pending || null,
    lastRoll: state.lastRoll || null,
    events: state.events || [],
    history: state.history || [],
    strategize: state.strategize,
    armies: {
      blue: inspectArmy(state.armies.blue),
      red: inspectArmy(state.armies.red),
    },
  }
}

function inspectArmy(army) {
  const profile = armyById(army.armyId)
  return {
    side: army.side,
    armyId: army.armyId,
    armyName: profile?.name || army.armyId,
    hundredths: army.hundredths,
    reserves: army.reserves,
    supplies: army.supplies,
    startingUnits: army.startingUnits,
    conditions: army.conditions,
    units: army.units.map(inspectUnit),
    leaders: army.leaders.map(inspectLeader),
  }
}

function inspectUnit(unit) {
  return {
    ...unit,
    percents: {
      bravery: displayPercent(unit.bravery),
      training: displayPercent(unit.training),
      intensity: displayPercent(unit.intensity),
      ranged: displayPercent(unit.ranged),
      melee: displayPercent(unit.melee),
      morale: displayPercent(unit.morale),
      energy: displayPercent(unit.energy),
      casualties: displayPercent(unit.casualties),
    },
  }
}

function inspectLeader(leader) {
  return {
    ...leader,
    percents: {
      leadership: displayPercent(leader.leadership),
      strategy: displayPercent(leader.strategy),
      courage: displayPercent(leader.courage),
    },
  }
}
