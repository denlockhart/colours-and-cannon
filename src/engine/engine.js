/** Shared battle engine. Runs under Node with no DOM, storage or network. */

import { resolveRoll } from './dice.js'
import { MODEL, actionMinutes, meleePower, moveAllowance, routChance, shootingPower, willingness } from './model.js'
import {
  MODEL_VERSION, RULES_VERSION, ROSTER_VERSION, SCHEMA_VERSION,
  addStat, clampInt, quantizeStat,
} from './numbers.js'
import { createRng, randomSeed } from './rng.js'
import { armyById, expandArmy, profileById } from './roster.js'
import { defaultBattleName, normalizeCover, normalizeEntrance } from './migrate.js'
import { resolveSideColors } from './colors.js'

const SIDES = ['blue', 'red']
const UNIT_ACTIONS = ['marchMove', 'standardMove', 'fastMove', 'rest', 'lightFire', 'volleyFire', 'charge']
const LEADER_ACTIONS = ['leaderMove', 'rally', 'strategize', 'reinforce', 'lead', 'leave']
const FIRE_ORDERS = ['lightFire', 'volleyFire']

export function createSession({ year, blue, red, seed } = {}) {
  const battleSeed = seed ?? randomSeed()
  const rng = createRng(battleSeed)
  const session = {
    schema: SCHEMA_VERSION,
    rulesVersion: RULES_VERSION,
    rosterVersion: ROSTER_VERSION,
    modelVersion: MODEL_VERSION,
    battleId: 'b' + battleSeed.toString(16),
    revision: 0,
    seed: battleSeed,
    rngState: rng.state(),
    year,
    minute: 0,
    phase: 'entrances',
    viewer: 'pass',
    passTo: 'blue',
    prompt: null,
    winner: null,
    endReason: null,
    history: [],
    events: [],
    lastRoll: null,
    receipts: {},
    armies: {
      blue: hydrateArmy(blue, year, 'blue', rng),
      red: hydrateArmy(red, year, 'red', rng),
    },
    strategize: { blue: null, red: null },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  session.name = defaultBattleName(session)
  session.colors = resolveSideColors(session.armies.blue.armyId, session.armies.red.armyId)
  recordEvent(session, 'session', `Battle created with seed ${battleSeed}.`)
  session.rngState = rng.state()
  session.phase = 'entrances'
  queuePass(session, 'blue', entrancePrompt(session, 'blue'))
  return session
}

function hydrateArmy(draftArmy, year, side, rng) {
  const expanded = draftArmy.units?.[0]?.profileId ? draftArmy : expandArmy(draftArmy, year, side)
  const energyState = MODEL.starting.energy[expanded.conditions.energy]
  const casualtyState = MODEL.starting.casualties[expanded.conditions.casualties]
  const energyShare = MODEL.starting.affected[expanded.conditions.energy]
  const casualtyShare = MODEL.starting.affected[expanded.conditions.casualties]
  const units = expanded.units.map((entry, index) => {
    const profile = profileById(entry.profileId)
    const tired = index / expanded.units.length < energyShare
    const hurt = index / expanded.units.length < casualtyShare
    return {
      id: `${side[0]}${index + 1}`,
      kind: 'unit',
      side,
      profileId: profile.id,
      label: entry.label,
      type: profile.type,
      scale: profile.scale,
      bravery: quantizeStat(profile.bravery),
      training: quantizeStat(profile.training),
      intensity: quantizeStat(profile.intensity),
      ranged: quantizeStat(profile.ranged),
      melee: quantizeStat(profile.melee),
      morale: 1,
      energy: tired ? quantizeStat(energyState) : 1,
      casualties: hurt ? quantizeStat(casualtyState) : 0,
      cover: 'none',
      status: 'pending',
      entrance: null,
      arrived: false,
      nextMinute: 0,
      lastFiredUpon: null,
      ledBy: null,
      baseBravery: quantizeStat(profile.bravery),
    }
  })
  const leaders = expanded.leaders.map((entry, index) => {
    const profile = profileById(entry.profileId)
    return {
      id: `${side[0]}L${index + 1}`,
      kind: 'leader',
      side,
      profileId: profile.id,
      label: profile.name,
      leadership: quantizeStat(profile.leadership),
      strategy: quantizeStat(profile.strategy),
      courage: quantizeStat(profile.courage),
      health: 'fit',
      status: 'pending',
      nextMinute: 0,
      leading: null,
    }
  })
  return {
    side,
    armyId: expanded.armyId,
    year,
    conditions: { ...expanded.conditions },
    hundredths: expanded.hundredths,
    reserves: expanded.reserves,
    startingUnits: units.length,
    units,
    leaders,
  }
}

export function applyCommand(session, command) {
  if (!command?.submissionId) return fail(session, 'Missing submission.')
  if (session.receipts[command.submissionId]) {
    return { session, outcome: session.receipts[command.submissionId], replayed: true }
  }
  session = recoverRetiredOrder(session)
  if (session.winner) return fail(session, 'The battle is over.')
  if (command.expectedRevision != null && command.expectedRevision !== session.revision) {
    return fail(session, 'This decision is out of date. Reload the current prompt.')
  }
  const prompt = session.prompt
  if (!prompt) return fail(session, 'There is no pending decision.')
  if (command.promptId && command.promptId !== prompt.id) return fail(session, 'That prompt is no longer active.')
  if (command.side && prompt.side && command.side !== prompt.side) return fail(session, 'That side cannot act now.')

  const next = clone(session)
  const rng = createRng(1)
  rng.restore(next.rngState)
  let outcome
  try {
    outcome = resolve(next, prompt, command, rng)
  } catch (error) {
    return fail(session, error.message || 'That action is not legal.')
  }
  next.rngState = rng.state()
  next.revision += 1
  next.updatedAt = Date.now()
  if (outcome?.hidden != null) {
    next.lastRoll = {
      action: command.action,
      actor: command.actor || prompt.actor,
      playerDice: outcome.playerDice,
      visibleTotal: outcome.visibleTotal,
      hidden: outcome.hidden,
      total: outcome.total,
      quality: outcome.total != null ? (outcome.total - 3) / 15 : null,
      seed: next.seed,
      rngState: next.rngState,
    }
    recordEvent(next, 'dice', `Hidden die ${outcome.hidden}; 3d6 total ${outcome.total}; visible ${outcome.visibleTotal}.`)
  }
  const stored = publicOutcome(outcome)
  next.receipts[command.submissionId] = stored
  next.history.push({
    revision: next.revision,
    minute: next.minute,
    action: command.action,
    actor: command.actor || prompt.actor,
    publicText: outcome.publicText,
  })
  recordEvent(next, command.action || prompt.kind, outcome.publicText || 'Command resolved.')
  checkVictory(next)
  if (next.winner) {
    next.phase = 'result'
    next.prompt = resultPrompt(next)
    next.viewer = 'shared'
    next.nextPrompt = null
  } else if (outcome.hold || outcome.revealed) {
    next.viewer = next.prompt?.side || next.passTo || next.viewer
  } else if (outcome.instruction && next.prompt?.kind !== 'pass') {
    next.nextPrompt = { kind: 'continue' }
    next.prompt = {
      id: 'ack-' + next.revision,
      kind: 'ack',
      side: prompt.side,
      title: 'On the table',
      instruction: outcome.instruction,
      publicText: outcome.publicText,
    }
    next.viewer = prompt.side || next.viewer
  } else {
    advance(next)
  }
  return { session: next, outcome: stored, replayed: false }
}

function publicOutcome(outcome) {
  if (!outcome) return outcome
  const { hidden, total, ...safe } = outcome
  return safe
}

function resolve(state, prompt, command, rng) {
  switch (prompt.kind) {
    case 'pass':
      return resolvePass(state, command)
    case 'entrances':
      return resolveEntrances(state, prompt, command)
    case 'entry':
      return resolveEntry(state, prompt, command, rng)
    case 'activation':
      return resolveActivation(state, prompt, command, rng)
    case 'order':
      return resolveOrder(state, prompt, command, rng)
    case 'facts':
      return resolveFacts(state, prompt, command, rng)
    case 'dice':
      return resolveDice(state, prompt, command, rng)
    case 'defend':
      return resolveDefend(state, prompt, command, rng)
    case 'ack':
      return resolveAck(state, command)
    default:
      throw new Error('Unknown prompt.')
  }
}

function resolvePass(state, command) {
  if (command.action !== 'ready') throw new Error('Confirm that you are ready.')
  state.viewer = state.passTo
  if (state.nextPrompt) {
    state.prompt = state.nextPrompt
    state.nextPrompt = null
  }
  return { publicText: `${labelSide(state, state.passTo)} is ready.`, instruction: null, revealed: true }
}

function resolveEntrances(state, prompt, command) {
  if (command.action !== 'lockEntrances') throw new Error('Assign every entrance, then lock the plan.')
  const army = state.armies[prompt.side]
  const assignments = command.facts?.entrances || {}
  for (const unit of army.units) {
    const entrance = normalizeEntrance(assignments[unit.id])
    if (!entrance) throw new Error(`Choose an entrance for ${unit.label}.`)
    unit.entrance = entrance
  }
  army.entrancesLocked = true
  return {
    publicText: `${labelSide(state, prompt.side)} has locked its entrance plan.`,
    instruction: 'Pass the phone. Do not reveal the chosen entrances.',
  }
}

function resolveEntry(state, prompt, command, rng) {
  const unit = findUnit(state, prompt.actor)
  if (command.action !== 'marchMove' && command.action !== 'enter') {
    throw new Error('Choose a march distance and complete entry.')
  }
  const allowance = moveAllowance(unit, 'marchMove')
  const requested = Number(command.facts?.distanceInches ?? allowance)
  if (!Number.isFinite(requested) || requested < 1) throw new Error('Enter a march distance of at least 1 inch.')
  if (requested > allowance) {
    throw new Error(`The unit can move ${allowance} inches toward the destination.`)
  }
  const distance = clampInt(requested, 1, allowance)
  applyMove(state, unit, 'marchMove', distance, rng, { entry: true })
  unit.status = 'inPlay'
  unit.arrived = true
  return {
    publicText: `${unit.label} entered at entrance ${unit.entrance}.`,
    instruction: `Move ${unit.label} ${distance} inches on from entrance ${unit.entrance}.`,
    actor: unit.id,
    distance,
    allowance,
  }
}

function resolveActivation(state, prompt, command, rng) {
  if (command.action !== 'begin') throw new Error('Begin the activation.')
  const actor = findActor(state, prompt.actor)
  if (actor.kind === 'unit') {
    const chance = routChance(actor)
    if (actor.morale <= 0 || (chance > 0.08 && rng() < chance)) {
      routUnit(state, actor)
      return {
        publicText: `${actor.label} routed before receiving an order.`,
        instruction: `Remove ${actor.label} from the table. ${routNotice(state.armies[actor.side])}`,
        routed: true,
        actor: actor.id,
        routNotice: routNotice(state.armies[actor.side]),
      }
    }
  }
  state.prompt = orderPrompt(state, actor)
  return { publicText: `${actor.label} is ready for orders.`, actor: actor.id, hold: true }
}

function resolveOrder(state, prompt, command, rng) {
  const actor = findActor(state, prompt.actor)
  const action = command.action
  if (actor.kind === 'leader') return beginLeader(state, actor, action, command, rng)
  if (!UNIT_ACTIONS.includes(action)) throw new Error('Choose an available unit action.')
  const legal = unitActions(state, actor).find(item => item.id === action)
  if (!legal?.available) throw new Error(legal?.reason || 'That action is not available.')

  // Movement and Charge collect table distance first. Willingness uses that
  // distance, so a longer order is riskier than a short one.
  if (['marchMove', 'standardMove', 'fastMove', 'charge'].includes(action)) {
    state.pending = { action, actor: actor.id, facts: { ...(command.facts || {}) } }
    state.prompt = factsPrompt(state, actor, action)
    return { publicText: `${actor.label} will attempt ${actionLabel(action)}.`, hold: true, actor: actor.id }
  }

  const refuse = maybeRefuse(actor, action, command.facts, rng)
  if (refuse === 'full') {
    spendTime(state, actor, action, 4)
    actor.morale = addStat(actor.morale, -0.04)
    return {
      publicText: `${actor.label} refused the order.`,
      instruction: `${actor.label} holds position.`,
      refused: true,
      actor: actor.id,
    }
  }

  if (FIRE_ORDERS.includes(action)) {
    state.pending = { action, actor: actor.id, facts: { ...(command.facts || {}) }, partial: refuse === 'partial' }
    state.prompt = factsPrompt(state, actor, action)
    return { publicText: `${actor.label} will attempt ${actionLabel(action)}.`, hold: true, actor: actor.id }
  }

  if (action === 'rest') {
    actor.morale = addStat(actor.morale, MODEL.rest.morale)
    actor.energy = addStat(actor.energy, MODEL.rest.energy)
    spendTime(state, actor, 'rest')
    return {
      publicText: `${actor.label} rested.`,
      instruction: `${actor.label} holds position and recovers morale and energy.`,
      actor: actor.id,
      morale: actor.morale,
      energy: actor.energy,
    }
  }
  throw new Error('Unhandled order.')
}

function resolveFacts(state, prompt, command, rng) {
  const pending = state.pending
  if (!pending) throw new Error('No order is waiting for table facts.')
  const actor = findActor(state, pending.actor)
  const action = pending.action
  if (actor.kind === 'leader') return finishLeader(state, actor, action, command, rng)

  if (['marchMove', 'standardMove', 'fastMove'].includes(action)) {
    const allowance = moveAllowance(actor, action)
    const requested = Number(command.facts?.distanceInches)
    if (!Number.isFinite(requested) || requested < 0) throw new Error('Enter a move distance in inches.')
    if (requested > allowance) {
      throw new Error(`The unit can move ${allowance} inches toward the destination.`)
    }
    const distance = clampInt(requested, 0, allowance)
    if (action === 'marchMove') {
      if (!canMarch(state, actor)) throw new Error(marchReason(state, actor))
      if (command.facts?.pathClear === false) throw new Error('The march path is not clear. Choose another order or wait.')
    }
    if (command.facts?.cover) actor.cover = normalizeCover(command.facts.cover)
    const refuse = maybeRefuse(actor, action, { distanceInches: distance }, rng)
    if (refuse === 'full') {
      spendTime(state, actor, action, 4)
      actor.morale = addStat(actor.morale, -0.04)
      state.pending = null
      return {
        publicText: `${actor.label} refused the order.`,
        instruction: `${actor.label} holds position.`,
        refused: true,
        actor: actor.id,
      }
    }
    const moved = refuse === 'partial' ? Math.max(0, Math.round(distance / 2)) : distance
    applyMove(state, actor, action, moved, rng)
    state.pending = null
    return {
      publicText: `${actor.label} completed ${actionLabel(action)}.`,
      instruction: moved === 0 ? `${actor.label} holds position.` : `Move ${actor.label} ${moved} inches.`,
      actor: actor.id,
      distance: moved,
      allowance,
    }
  }

  if (FIRE_ORDERS.includes(action)) {
    const target = findUnit(state, command.facts?.targetId)
    if (!target || target.side === actor.side || target.status !== 'inPlay') throw new Error('Choose an enemy unit on the table.')
    const range = clampInt(command.facts?.rangeInches, 1, 60)
    const cover = normalizeCover(command.facts?.cover || target.cover)
    target.cover = cover
    state.pending = { ...pending, facts: { targetId: target.id, range, cover } }
    state.prompt = dicePrompt(state, actor, action)
    return { publicText: `${actor.label} will fire at ${target.label}.`, hold: true }
  }

  if (action === 'charge') {
    const target = findUnit(state, command.facts?.targetId)
    if (!target || target.side === actor.side || target.status !== 'inPlay') throw new Error('Choose an enemy unit to charge.')
    const allowance = moveAllowance(actor, 'charge')
    const requested = Number(command.facts?.distanceInches)
    if (!Number.isFinite(requested) || requested < 1) throw new Error('Enter a charge distance of at least 1 inch.')
    if (requested > allowance) {
      throw new Error(`The unit can move ${allowance} inches toward the destination.`)
    }
    const distance = clampInt(requested, 1, allowance)
    const facing = command.facts?.facing
    if (!['frontal', 'flank', 'rear'].includes(facing)) throw new Error('Declare a frontal, flank or rear charge.')
    const refuse = maybeRefuse(actor, 'charge', { distanceInches: distance }, rng)
    if (refuse === 'full') {
      spendTime(state, actor, 'charge', 4)
      actor.morale = addStat(actor.morale, -0.04)
      state.pending = null
      return {
        publicText: `${actor.label} refused the charge.`,
        instruction: `${actor.label} holds position.`,
        refused: true,
        actor: actor.id,
      }
    }
    const approach = refuse === 'partial' ? Math.max(1, Math.round(distance / 2)) : distance
    state.pending = { ...pending, facts: { targetId: target.id, distance: approach, facing }, partial: refuse === 'partial' }
    if (facing === 'frontal') {
      state.prompt = defendPrompt(state, target, actor, distance)
      state.passTo = target.side
      return { publicText: `${actor.label} charges ${target.label}.`, hold: true, instruction: `Pass the phone to ${labelSide(state, target.side)} for a possible defensive response.` }
    }
    state.prompt = dicePrompt(state, actor, 'charge')
    return { publicText: `${actor.label} charges the ${facing} of ${target.label}.`, hold: true }
  }
  throw new Error('Those facts do not match the order.')
}

function resolveDice(state, prompt, command, rng) {
  const pending = state.pending
  const actor = findActor(state, prompt.actor)
  const roll = resolveRoll({
    playerDice: command.facts?.playerDice,
    playerTotal: command.facts?.playerTotal,
    rng,
  })
  const quality = (roll.total - 3) / 15

  if (pending?.action && FIRE_ORDERS.includes(pending.action)) {
    const target = findUnit(state, pending.facts.targetId)
    const spec = MODEL.fire[pending.action]
    const range = MODEL.rangeFalloff(pending.facts.range)
    const cover = MODEL.coverFactor[pending.facts.cover] ?? 1
    const power = shootingPower(actor)
    const hit = quantizeStat(spec.casualties * power * range * cover * (0.55 + 0.9 * quality))
    inflict(state, target, hit, spec.morale * (0.6 + quality))
    target.lastFiredUpon = state.minute
    actor.energy = addStat(actor.energy, -spec.energy)
    target.nextMinute = Math.max(target.nextMinute, state.minute + spec.delay)
    spendTime(state, actor, pending.action)
    state.pending = null
    return playerRollOutcome(actor, pending.action, roll, {
      publicText: `${actor.label} fired on ${target.label}.`,
      instruction: `Apply the fire to ${target.label} and note any removed figures.`,
      targetId: target.id,
    })
  }

  if (pending?.action === 'charge' || prompt.follow === 'melee') {
    const target = findUnit(state, pending.facts.targetId)
    const bonus = MODEL.chargeBonus(actor.energy, actor.intensity)
    const power = quantizeStat(meleePower(actor) + bonus)
    const hit = quantizeStat(MODEL.meleeCasualtyScale * power * (0.5 + quality))
    inflict(state, target, hit, 0.08 + 0.08 * quality)
    inflict(state, actor, quantizeStat(MODEL.meleeCasualtyScale * meleePower(target) * 0.45), 0.05)
    actor.energy = addStat(actor.energy, -MODEL.energyCost.charge)
    spendTime(state, actor, 'charge', pending.facts.distance)
    state.pending = null
    const meleeNotice = target.status === 'routed' ? ` ${routNotice(state.armies[target.side])}` : ''
    return playerRollOutcome(actor, 'charge', roll, {
      publicText: `${actor.label} fought ${target.label} in melee.`,
      instruction: `Resolve the melee on the table between ${actor.label} and ${target.label}.${meleeNotice}`,
    })
  }

  if (pending?.action === 'rally') {
    const target = findUnit(state, pending.facts.targetId)
    const gain = quantizeStat(MODEL.rally(actor.leadership) * (0.5 + quality))
    target.morale = addStat(target.morale, gain)
    spendTime(state, actor, 'rally')
    state.pending = null
    return playerRollOutcome(actor, 'rally', roll, {
      publicText: `${actor.label} rallied ${target.label}.`,
      instruction: `${target.label} recovers composure.`,
    })
  }

  if (pending?.action === 'defendFire') {
    const charger = findUnit(state, pending.facts.chargerId)
    const fireOrder = pending.facts.fireOrder === 'volleyFire' ? 'volleyFire' : 'lightFire'
    const spec = MODEL.fire[fireOrder]
    const bonus = MODEL.defensiveFireBonus(pending.facts.distance)
    const hit = quantizeStat((spec.casualties + bonus) * shootingPower(actor) * (0.55 + 0.8 * quality))
    inflict(state, charger, hit, spec.morale)
    charger.lastFiredUpon = state.minute
    actor.energy = addStat(actor.energy, -spec.energy)
    spendTime(state, actor, fireOrder)
    state.pending = { action: 'charge', actor: charger.id, facts: pending.facts.chargeFacts }
    if (charger.status === 'routed') {
      state.pending = null
      spendTime(state, charger, 'charge', pending.facts.distance)
      return playerRollOutcome(actor, fireOrder, roll, {
        publicText: `${actor.label} broke the charge with defensive fire.`,
        instruction: `Remove ${charger.label} from the table. ${routNotice(state.armies[charger.side])}`,
      })
    }
    state.prompt = dicePrompt(state, charger, 'charge')
    state.prompt.follow = 'melee'
    state.passTo = charger.side
    return playerRollOutcome(actor, fireOrder, roll, {
      publicText: `${actor.label} fired at the charging ${charger.label}.`,
      instruction: `Pass the phone back to ${labelSide(state, charger.side)} for the melee roll.`,
      hold: true,
    })
  }

  throw new Error('No roll is pending.')
}

function resolveDefend(state, prompt, command, rng) {
  const defender = findUnit(state, prompt.actor)
  if (command.action === 'decline') {
    const charger = findUnit(state, state.pending.actor)
    state.prompt = dicePrompt(state, charger, 'charge')
    state.prompt.follow = 'melee'
    state.passTo = charger.side
    return { publicText: `${defender.label} holds fire.`, instruction: `Pass the phone to ${labelSide(state, charger.side)}.`, hold: true }
  }
  if (command.action !== 'lightFire' && command.action !== 'volleyFire') {
    throw new Error('Decline or fire.')
  }
  state.pending = {
    action: 'defendFire',
    actor: defender.id,
    facts: {
      chargerId: state.pending.actor,
      distance: state.pending.facts.distance,
      chargeFacts: state.pending.facts,
      fireOrder: command.action,
    },
  }
  state.prompt = dicePrompt(state, defender, command.action)
  return { publicText: `${defender.label} will fire at the chargers.`, hold: true }
}

function resolveAck(state, command) {
  if (command.action !== 'ack') throw new Error('Confirm the tabletop step.')
  state.nextPrompt = null
  return { publicText: 'Table step confirmed.', instruction: null }
}

function beginLeader(state, leader, action, command, rng) {
  const legal = leaderActions(state, leader).find(item => item.id === action)
  if (!legal?.available) throw new Error(legal?.reason || 'That leader action is not available.')
  if (action === 'leave') {
    const unit = findUnit(state, leader.leading)
    if (unit) {
      unit.ledBy = null
      unit.bravery = unit.baseBravery
    }
    leader.leading = null
    spendTime(state, leader, 'leave')
    return { publicText: `${leader.label} left the unit.`, instruction: `Place ${leader.label} beside the unit.`, actor: leader.id }
  }
  if (action === 'leaderMove') {
    spendTime(state, leader, 'leaderMove', MODEL.leaderMoveInches)
    return { publicText: `${leader.label} moved.`, instruction: `Move ${leader.label} up to 18 inches.`, actor: leader.id }
  }
  state.pending = { action, actor: leader.id, facts: { ...(command.facts || {}) } }
  state.prompt = factsPrompt(state, leader, action)
  return { publicText: `${leader.label} will ${actionLabel(action)}.`, hold: true, actor: leader.id }
}

function finishLeader(state, leader, action, command, rng) {
  const army = state.armies[leader.side]
  if (action === 'rally') {
    const target = friendlyUnit(state, leader, command.facts?.targetId)
    state.pending.facts.targetId = target.id
    state.prompt = dicePrompt(state, leader, 'rally')
    return { publicText: `${leader.label} attempts to rally ${target.label}.`, hold: true }
  }
  if (action === 'strategize') {
    const spec = MODEL.strategize(leader.strategy)
    state.strategize[leader.side] = { until: state.minute + spec.minutes, factor: spec.factor, leader: leader.id }
    spendTime(state, leader, 'strategize')
    state.pending = null
    return { publicText: `${leader.label} issued new plans.`, instruction: 'Friendly units act a little faster for a time.', actor: leader.id }
  }
  if (action === 'reinforce') {
    if (army.reserves <= 0) throw new Error('No reserves remain.')
    if (command.facts?.enemyCloser === true) throw new Error('An enemy is closer to the receiving unit’s board edge.')
    if (command.facts?.enemyCloser !== false) throw new Error('Answer the board-edge check.')
    const target = friendlyUnit(state, leader, command.facts?.targetId)
    if (target.casualties <= 0) throw new Error('That unit has no casualties to replace.')
    target.casualties = addStat(target.casualties, -MODEL.reinforceCasualties)
    army.reserves -= 1
    spendTime(state, leader, 'reinforce')
    state.pending = null
    return {
      publicText: `${leader.label} reinforced ${target.label}.`,
      instruction: `Replace figures in ${target.label}. Morale does not recover.`,
      actor: leader.id,
    }
  }
  if (action === 'lead') {
    const target = friendlyUnit(state, leader, command.facts?.targetId)
    if (target.ledBy) throw new Error('That unit already has a leader.')
    const bonus = MODEL.leadBonus(leader.courage)
    target.ledBy = leader.id
    target.bravery = addStat(target.baseBravery, bonus.bravery)
    target.morale = addStat(target.morale, bonus.morale)
    leader.leading = target.id
    spendTime(state, leader, 'lead')
    state.pending = null
    return { publicText: `${leader.label} joined ${target.label}.`, instruction: `Place ${leader.label} with ${target.label}.`, actor: leader.id }
  }
  throw new Error('Unhandled leader action.')
}

function applyMove(state, unit, action, distance, rng, { entry } = {}) {
  const cost = MODEL.energyCost[action] * Math.max(0.4, distance / (MODEL.suggested[action] || 8))
  unit.energy = addStat(unit.energy, -cost)
  if (!entry) spendTime(state, unit, action, distance)
  else unit.nextMinute = state.minute + actionMinutes(action, distance, unit, strategizeFactor(state, unit.side))
}

function maybeRefuse(unit, action, facts, rng) {
  if (['rest', 'lightFire', 'volleyFire'].includes(action) && unit.morale >= 0.35) return null
  const suggested = MODEL.suggested[action] || 8
  const danger = action === 'charge' ? 0.25 + unit.casualties * 0.3 : action === 'fastMove' ? 0.12 : 0
  const will = willingness(unit, { distance: facts?.distanceInches, suggested, danger })
  const roll = rng()
  if (roll > will + 0.15) return 'full'
  if (roll > will && ['marchMove', 'standardMove', 'fastMove', 'charge'].includes(action)) return 'partial'
  return null
}

function inflict(state, unit, casualties, moraleLoss) {
  unit.casualties = addStat(unit.casualties, casualties)
  const slowed = moraleLoss * (1 - 0.45 * unit.bravery)
  unit.morale = addStat(unit.morale, -slowed)
  if (unit.casualties >= 1) {
    unit.casualties = 1
    routUnit(state, unit)
  }
}

function routUnit(state, unit) {
  unit.status = 'routed'
  unit.nextMinute = 1_000_000
  if (unit.ledBy) {
    const leader = findLeader(state, unit.ledBy)
    if (leader) leader.leading = null
    unit.ledBy = null
  }
  if (state.armies?.[unit.side]) {
    const left = routsUntilDefeat(state.armies[unit.side])
    recordEvent(state, 'rout', `${unit.label} routed. ${left} more rout${left === 1 ? '' : 's'} before ${labelSide(state, unit.side)} loses.`)
  }
}

export function routsUntilDefeat(army) {
  const start = army.startingUnits
  const routed = army.units.filter(unit => unit.status === 'routed').length
  let extra = 0
  while (routed + extra < start * 0.5) extra += 1
  return extra
}

export function routNotice(army) {
  const left = routsUntilDefeat(army)
  if (left <= 0) return 'This army has reached the 50% rout threshold.'
  if (left === 1) return '1 more unit can rout before this army loses the battle.'
  return `${left} more units can rout before this army loses the battle.`
}

function spendTime(state, actor, action, distance) {
  const factor = strategizeFactor(state, actor.side)
  const minutes = actionMinutes(action, distance, actor.kind === 'unit' ? actor : { training: 0.7, energy: 1 }, factor)
  actor.nextMinute = state.minute + minutes
  state.minute = Math.max(state.minute, Math.min(actor.nextMinute, state.minute + minutes))
}

function strategizeFactor(state, side) {
  const plan = state.strategize[side]
  if (plan && plan.until > state.minute) return plan.factor
  return 1
}

function canMarch(state, unit) {
  if (unit.lastFiredUpon == null) return true
  return state.minute - unit.lastFiredUpon >= MODEL.marchWaitMinutes(unit.training)
}

function marchReason(state, unit) {
  const wait = MODEL.marchWaitMinutes(unit.training)
  const left = wait - (state.minute - unit.lastFiredUpon)
  return `Wait ${left} more battle minutes after incoming fire before marching.`
}

export function unitActions(state, unit) {
  return UNIT_ACTIONS.map(id => {
    if (unit.status !== 'inPlay') return { id, available: false, reason: 'The unit is not in play.' }
    if (id === 'marchMove' && !canMarch(state, unit)) return { id, available: false, reason: marchReason(state, unit) }
    if (FIRE_ORDERS.includes(id) && unit.ranged < 0.2) return { id, available: false, reason: 'This unit has little ranged strength.' }
    if (id === 'charge' && unit.energy < 0.12) return { id, available: false, reason: 'Too exhausted to charge.' }
    return { id, available: true, reason: null, risky: unit.morale < 0.5 || (id === 'fastMove' && unit.energy < 0.4) }
  })
}

export function leaderActions(state, leader) {
  return LEADER_ACTIONS.map(id => {
    if (leader.status === 'removed' || leader.health === 'killed') return { id, available: false, reason: 'The leader is out of play.' }
    if (leader.leading && id !== 'leave') return { id, available: false, reason: 'While leading a unit the only action is Leave a Unit.' }
    if (!leader.leading && id === 'leave') return { id, available: false, reason: 'The leader is not leading a unit.' }
    if (id === 'lead' && (leader.health === 'light' || leader.health === 'heavy')) return { id, available: false, reason: 'A wounded leader cannot lead a unit.' }
    if (id === 'rally' && leader.health === 'heavy') return { id, available: false, reason: 'A heavily wounded leader cannot rally.' }
    if (id === 'reinforce' && state.armies[leader.side].reserves <= 0) return { id, available: false, reason: 'No reserves remain.' }
    return { id, available: true, reason: null }
  })
}

function advance(state) {
  if (state.phase === 'entrances') {
    if (!state.armies.blue.entrancesLocked) {
      queuePass(state, 'blue', entrancePrompt(state, 'blue'))
      return
    }
    if (!state.armies.red.entrancesLocked) {
      queuePass(state, 'red', entrancePrompt(state, 'red'))
      return
    }
    state.phase = 'entry'
  }
  if (state.phase === 'entry') {
    const next = nextPending(state)
    if (next) {
      queuePass(state, next.side, entryPrompt(state, next))
      return
    }
    state.phase = 'battle'
    for (const side of SIDES) {
      for (const leader of state.armies[side].leaders) {
        leader.status = 'inPlay'
        leader.nextMinute = state.minute
      }
    }
  }
  const actor = nextActor(state)
  if (!actor) {
    state.winner = 'draw'
    state.endReason = 'No units remain able to act.'
    return
  }
  state.minute = Math.max(state.minute, actor.nextMinute)
  queuePass(state, actor.side, activationPrompt(state, actor))
}

function nextPending(state) {
  const pending = []
  for (const side of SIDES) {
    for (const unit of state.armies[side].units) {
      if (unit.status === 'pending') pending.push(unit)
    }
  }
  pending.sort((a, b) => a.side === b.side ? a.id.localeCompare(b.id) : a.side === 'blue' ? -1 : 1)
  return pending[0] || null
}

function nextActor(state) {
  const actors = []
  for (const side of SIDES) {
    for (const unit of state.armies[side].units) {
      if (unit.status === 'inPlay') actors.push(unit)
    }
    for (const leader of state.armies[side].leaders) {
      if (leader.status === 'inPlay' && leader.health !== 'killed') actors.push(leader)
    }
  }
  actors.sort((a, b) => {
    if (a.nextMinute !== b.nextMinute) return a.nextMinute - b.nextMinute
    if (a.side !== b.side) return a.side === 'blue' ? -1 : 1
    return a.id.localeCompare(b.id)
  })
  return actors[0] || null
}

function checkVictory(state) {
  const blueRouted = state.armies.blue.units.filter(u => u.status === 'routed').length
  const redRouted = state.armies.red.units.filter(u => u.status === 'routed').length
  const blueNeed = state.armies.blue.startingUnits * 0.5
  const redNeed = state.armies.red.startingUnits * 0.5
  const blueWins = redRouted >= redNeed && redNeed > 0
  const redWins = blueRouted >= blueNeed && blueNeed > 0
  if (blueWins && redWins) {
    state.winner = 'draw'
    state.endReason = 'Both sides routed 50% of the opposing units.'
  } else if (blueWins) {
    state.winner = 'blue'
    state.endReason = `${labelSide(state, 'blue')} routed 50% of the opposing units.`
  } else if (redWins) {
    state.winner = 'red'
    state.endReason = `${labelSide(state, 'red')} routed 50% of the opposing units.`
  }
}

function queuePass(state, side, prompt) {
  state.passTo = side
  state.viewer = 'pass'
  state.nextPrompt = prompt
  state.prompt = {
    id: 'pass-' + state.revision,
    kind: 'pass',
    side,
    title: `Pass to ${labelSide(state, side)}`,
  }
  state.phase = prompt.kind === 'entry' ? 'entry' : state.phase === 'entrances' ? 'entrances' : (state.phase === 'entrances' ? 'entrances' : state.phase)
}

function entrancePrompt(state, side) {
  return {
    id: 'ent-' + side,
    kind: 'entrances',
    side,
    actor: side,
    title: `${labelSide(state, side)} entrances`,
    units: state.armies[side].units.map(unit => ({ id: unit.id, label: unit.label })),
  }
}

function entryPrompt(state, unit) {
  return {
    id: 'entry-' + unit.id,
    kind: 'entry',
    side: unit.side,
    actor: unit.id,
    title: `Enter ${unit.label}`,
    entrance: unit.entrance,
    suggested: moveAllowance(unit, 'marchMove'),
    allowance: moveAllowance(unit, 'marchMove'),
  }
}

function activationPrompt(state, actor) {
  return {
    id: 'act-' + actor.id + '-' + state.minute,
    kind: 'activation',
    side: actor.side,
    actor: actor.id,
    title: `${actor.label} activates`,
    minute: state.minute,
  }
}

function orderPrompt(state, actor) {
  return {
    id: 'ord-' + actor.id + '-' + state.revision,
    kind: 'order',
    side: actor.side,
    actor: actor.id,
    title: actor.label,
    actions: actor.kind === 'unit' ? unitActions(state, actor) : leaderActions(state, actor),
  }
}

function factsPrompt(state, actor, action) {
  return {
    id: 'facts-' + actor.id + '-' + state.revision,
    kind: 'facts',
    side: actor.side,
    actor: actor.id,
    action,
    title: actionLabel(action),
    suggested: actor.kind === 'unit' && MODEL.actionPace[action]
      ? moveAllowance(actor, action)
      : (MODEL.suggested[action] || (action === 'leaderMove' ? 18 : 8)),
    allowance: actor.kind === 'unit' && MODEL.actionPace[action] ? moveAllowance(actor, action) : undefined,
    enemies: enemyUnits(state, actor.side),
    friends: friendlyUnits(state, actor.side),
  }
}

function dicePrompt(state, actor, action) {
  return {
    id: 'dice-' + actor.id + '-' + state.revision,
    kind: 'dice',
    side: actor.side,
    actor: actor.id,
    action,
    title: 'Attack roll',
  }
}

function defendPrompt(state, defender, charger, distance) {
  return {
    id: 'def-' + defender.id + '-' + state.revision,
    kind: 'defend',
    side: defender.side,
    actor: defender.id,
    title: 'Defensive fire',
    charger: charger.label,
    distance,
  }
}

function resultPrompt(state) {
  return { id: 'result', kind: 'result', title: 'Battle over', winner: state.winner, reason: state.endReason }
}

function playerRollOutcome(actor, action, roll, extra) {
  return {
    ...extra,
    actor: actor.id,
    visibleTotal: roll.visibleTotal,
    playerDice: roll.playerDice,
    // Hidden die and combined total stay in the engine outcome for tests, never in project().
    hidden: roll.hidden,
    total: roll.total,
  }
}

export function project(state, viewer = state.viewer) {
  if (!state) return null
  if (state.prompt?.kind === 'pass' || viewer === 'pass') {
    return {
      view: 'pass',
      title: state.prompt?.title || `Pass to ${labelSide(state, state.passTo)}`,
      passTo: state.passTo,
      reason: 'The next decision belongs to the other commander.',
      prompt: { id: state.prompt.id, kind: 'pass', side: state.passTo },
      revision: state.revision,
      minute: state.minute,
      phase: state.phase,
    }
  }
  const side = viewer === 'blue' || viewer === 'red' ? viewer : null
  const prompt = publicPrompt(state, side)
  return {
    view: state.winner ? 'result' : 'play',
    revision: state.revision,
    minute: state.minute,
    hours: Math.floor(state.minute / 60),
    minutes: state.minute % 60,
    phase: state.phase,
    year: state.year,
    name: state.name,
    viewer: side,
    prompt,
    clock: { minute: state.minute, hours: Math.floor(state.minute / 60), minutes: state.minute % 60 },
    rout: routView(state),
    colors: state.colors || resolveSideColors(state.armies.blue.armyId, state.armies.red.armyId),
    winner: state.winner,
    endReason: state.endReason,
    own: side ? armyView(state.armies[side], true) : null,
    enemy: side ? armyView(state.armies[side === 'blue' ? 'red' : 'blue'], false) : publicArmies(state),
    history: state.history.map(item => ({ minute: item.minute, text: item.publicText })),
  }
}

function publicPrompt(state, side) {
  const prompt = state.prompt
  if (!prompt) return null
  if (prompt.kind === 'result') return prompt
  if (side && prompt.side && prompt.side !== side && prompt.kind !== 'pass') {
    return { id: prompt.id, kind: 'wait', title: 'Wait', side: prompt.side }
  }
  const copy = { ...prompt }
  if (copy.kind === 'order' && side) {
    const actor = findActor(state, copy.actor)
    copy.actorView = actor.kind === 'unit' ? unitView(actor, true) : leaderView(actor, true)
    copy.actions = actor.kind === 'unit' ? unitActions(state, actor) : leaderActions(state, actor)
  }
  if (copy.kind === 'entry' && side) {
    const unit = findUnit(state, copy.actor)
    if (unit) {
      copy.allowance = moveAllowance(unit, 'marchMove')
      copy.suggested = copy.allowance
    }
  }
  if (copy.kind === 'facts' && side && copy.allowance == null && MODEL.actionPace[copy.action]) {
    const actor = findUnit(state, copy.actor)
    if (actor) {
      copy.allowance = moveAllowance(actor, copy.action)
      copy.suggested = copy.allowance
    }
  }
  return copy
}

function armyView(army, owner) {
  return {
    side: army.side,
    armyId: army.armyId,
    armyName: armyById(army.armyId)?.name || army.armyId,
    hundredths: owner ? army.hundredths : undefined,
    reserves: owner ? army.reserves : undefined,
    startingUnits: army.startingUnits,
    units: army.units.map(unit => unitView(unit, owner)),
    leaders: army.leaders.map(leader => leaderView(leader, owner)),
  }
}

function unitView(unit, owner) {
  const base = {
    id: unit.id,
    label: unit.label,
    type: unit.type,
    scale: unit.scale,
    status: unit.status,
    arrived: unit.arrived,
  }
  if (!owner) return base
  return {
    ...base,
    bravery: unit.bravery,
    training: unit.training,
    intensity: unit.intensity,
    ranged: unit.ranged,
    melee: unit.melee,
    morale: unit.morale,
    energy: unit.energy,
    casualties: unit.casualties,
    cover: unit.cover,
    nextMinute: unit.nextMinute,
    entrance: unit.entrance,
    ledBy: unit.ledBy,
  }
}

function leaderView(leader, owner) {
  const base = { id: leader.id, label: leader.label, status: leader.status, health: owner ? leader.health : undefined }
  if (!owner) return { id: leader.id, label: leader.label, status: leader.status }
  return {
    ...base,
    leadership: leader.leadership,
    strategy: leader.strategy,
    courage: leader.courage,
    nextMinute: leader.nextMinute,
    leading: leader.leading,
  }
}

function routView(state) {
  const blue = state.armies.blue.units.filter(u => u.status === 'routed').length
  const red = state.armies.red.units.filter(u => u.status === 'routed').length
  const blueNeed = state.armies.blue.startingUnits * 0.5
  const redNeed = state.armies.red.startingUnits * 0.5
  return {
    blueRouted: blue,
    redRouted: red,
    blueStart: state.armies.blue.startingUnits,
    redStart: state.armies.red.startingUnits,
    blueName: armyById(state.armies.blue.armyId)?.name || 'Blue',
    redName: armyById(state.armies.red.armyId)?.name || 'Red',
    blueShare: blueNeed ? Math.max(0, (blueNeed - blue) / blueNeed) * 0.5 : 0.5,
    redShare: redNeed ? Math.max(0, (redNeed - red) / redNeed) * 0.5 : 0.5,
    blueLeft: routsUntilDefeat(state.armies.blue),
    redLeft: routsUntilDefeat(state.armies.red),
  }
}

function publicArmies(state) {
  return {
    blue: armyView(state.armies.blue, false),
    red: armyView(state.armies.red, false),
  }
}

export function revealReady(state) {
  const next = clone(state)
  if (next.prompt?.kind === 'pass' && next.nextPrompt) {
    next.viewer = next.passTo
    next.prompt = next.nextPrompt
    next.nextPrompt = null
  }
  return next
}

function enemyUnits(state, side) {
  return state.armies[side === 'blue' ? 'red' : 'blue'].units
    .filter(unit => unit.status === 'inPlay')
    .map(unit => ({ id: unit.id, label: unit.label }))
}

function friendlyUnits(state, side) {
  return state.armies[side].units
    .filter(unit => unit.status === 'inPlay')
    .map(unit => ({ id: unit.id, label: unit.label, casualties: unit.casualties }))
}

function friendlyUnit(state, leader, id) {
  const unit = findUnit(state, id)
  if (!unit || unit.side !== leader.side || unit.status !== 'inPlay') throw new Error('Choose a friendly unit on the table.')
  return unit
}

function findUnit(state, id) {
  for (const side of SIDES) {
    const unit = state.armies[side].units.find(item => item.id === id)
    if (unit) return unit
  }
  return null
}

function findLeader(state, id) {
  for (const side of SIDES) {
    const leader = state.armies[side].leaders.find(item => item.id === id)
    if (leader) return leader
  }
  return null
}

function findActor(state, id) {
  return findUnit(state, id) || findLeader(state, id)
}

function labelSide(state, side) {
  const army = state?.armies?.[side]
  const name = armyById(army?.armyId)?.name
  if (name) return name
  return side === 'blue' ? 'Blue' : 'Red'
}

function recordEvent(state, kind, text) {
  if (!state.events) state.events = []
  state.events.push({
    revision: state.revision,
    minute: state.minute,
    kind,
    text,
  })
  if (state.events.length > 400) state.events.splice(0, state.events.length - 400)
}

function actionLabel(action) {
  return {
    marchMove: 'March Move',
    standardMove: 'Standard Move',
    fastMove: 'Fast Move',
    rest: 'Rest',
    lightFire: 'Light Fire',
    volleyFire: 'Volley Fire',
    charge: 'Charge',
    leaderMove: 'Move',
    rally: 'Rally',
    strategize: 'Strategize',
    reinforce: 'Reinforce',
    lead: 'Lead a Unit',
    leave: 'Leave a Unit',
  }[action] || action
}

function clone(value) {
  return structuredClone(value)
}

function fail(session, message) {
  return { session, error: message, outcome: null, replayed: false }
}

function recoverRetiredOrder(session) {
  const pendingSupply = session.pending?.action === 'supply'
  const promptSupply = session.prompt?.action === 'supply'
  if (!pendingSupply && !promptSupply) return session
  const next = clone(session)
  const actor = findActor(next, next.prompt?.actor || next.pending?.actor)
  next.pending = null
  if (actor) next.prompt = orderPrompt(next, actor)
  return next
}

export function legalFireOrders() {
  return [...FIRE_ORDERS]
}

export { UNIT_ACTIONS, LEADER_ACTIONS, FIRE_ORDERS, moveAllowance }
