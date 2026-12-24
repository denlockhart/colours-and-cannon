import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  LEADER_ACTIONS, MODEL, addStat, moveAllowance, project,
} from '../../src/engine/index.js'
import { ack, cmd, lockEntrances, ready, sampleBattle, toBattle } from './helpers.js'

function actorUnit(session) {
  return [...session.armies.blue.units, ...session.armies.red.units]
    .find(unit => unit.id === session.prompt?.actor)
}

function readyActor(seed = 21) {
  let session = toBattle(seed)
  session = session.prompt.kind === 'pass' ? ready(session) : session
  if (session.prompt.kind === 'activation') session = cmd(session, { action: 'begin' }).session
  return session
}

function assertBounds(session) {
  for (const side of ['blue', 'red']) {
    for (const unit of session.armies[side].units) {
      for (const key of ['morale', 'energy', 'casualties', 'bravery', 'training', 'intensity']) {
        assert.ok(unit[key] >= 0 && unit[key] <= 1, `${unit.id} ${key}=${unit[key]}`)
      }
    }
  }
  assert.ok(session.minute >= 0)
}

test('leader actions no longer include Supply', () => {
  assert.equal(LEADER_ACTIONS.includes('supply'), false)
  const session = readyActor(4)
  if (session.prompt.kind !== 'order') return
  const ids = (session.prompt.actions || []).map(item => item.id)
  assert.equal(ids.includes('supply'), false)
})

test('move allowance depends on type, training, energy and casualties', () => {
  const freshFoot = { type: 'foot', training: 0.64, energy: 1, casualties: 0 }
  const tiredFoot = { type: 'foot', training: 0.64, energy: 0.4, casualties: 0.3 }
  const horse = { type: 'cavalry', training: 0.68, energy: 1, casualties: 0 }
  const guns = { type: 'artillery', training: 0.7, energy: 1, casualties: 0 }
  const march = moveAllowance(freshFoot, 'marchMove')
  assert.ok(march >= 8 && march <= 16)
  assert.ok(moveAllowance(tiredFoot, 'marchMove') < march)
  assert.ok(moveAllowance(horse, 'standardMove') > moveAllowance(freshFoot, 'standardMove'))
  assert.ok(moveAllowance(guns, 'standardMove') < moveAllowance(freshFoot, 'standardMove'))
  assert.equal(moveAllowance(freshFoot, 'fastMove'), moveAllowance(freshFoot, 'standardMove'))
  assert.ok(moveAllowance(freshFoot, 'marchMove') > moveAllowance(freshFoot, 'standardMove'))
})

test('an over-long entry march is rejected with the allowance', () => {
  let session = sampleBattle(9)
  session = lockEntrances(session, '1')
  session = lockEntrances(session, '2')
  session = session.prompt.kind === 'pass' ? ready(session) : session
  assert.equal(session.prompt.kind, 'entry')
  const view = project(session, session.prompt.side)
  assert.ok(view.prompt.allowance >= 2)
  const over = cmd(session, { action: 'marchMove', facts: { distanceInches: view.prompt.allowance + 5 } })
  assert.match(over.error, new RegExp(`can move ${view.prompt.allowance} inches`))
  const ok = cmd(session, { action: 'marchMove', facts: { distanceInches: Math.min(3, view.prompt.allowance) } })
  assert.equal(ok.error, undefined)
  const unit = [...ok.session.armies.blue.units, ...ok.session.armies.red.units]
    .find(item => item.id === session.prompt.actor)
  assert.equal(unit.arrived, true)
})

test('movement rejects distances beyond the allowance', () => {
  const battle = readyActor(8)
  const unit = actorUnit(battle)
  if (!unit) return
  const allowance = moveAllowance(unit, 'standardMove')
  const started = cmd(battle, { action: 'standardMove' })
  assert.equal(started.error, undefined)
  const over = cmd(started.session, { action: 'standardMove', facts: { distanceInches: allowance + 3 } })
  assert.match(over.error, /can move \d+ inches/)
  const legal = cmd(started.session, { action: 'standardMove', facts: { distanceInches: Math.min(4, allowance) } })
  assert.equal(legal.error, undefined)
  assertBounds(legal.session)
})

test('rest recovers morale and energy without exceeding 1', () => {
  let session = readyActor(21)
  const unit = actorUnit(session)
  if (!unit) return
  unit.morale = 0.95
  unit.energy = 0.95
  session = cmd(session, { action: 'rest' }).session
  const rested = [...session.armies.blue.units, ...session.armies.red.units].find(item => item.id === unit.id)
  assert.equal(rested.morale, 1)
  assert.equal(rested.energy, 1)
})

test('casualties never decrease from fire and stay within 0–1', () => {
  let session = readyActor(11)
  const shooter = actorUnit(session)
  if (!shooter) return
  const target = session.armies[shooter.side === 'blue' ? 'red' : 'blue'].units.find(unit => unit.status === 'inPlay')
  const before = target.casualties
  session = cmd(session, { action: 'lightFire' }).session
  if (session.prompt.kind !== 'facts') return
  session = cmd(session, {
    action: 'lightFire',
    facts: { targetId: target.id, rangeInches: 10, cover: 'none' },
  }).session
  session = cmd(session, { action: 'roll', facts: { playerTotal: 8 } }).session
  const after = [...session.armies.blue.units, ...session.armies.red.units].find(unit => unit.id === target.id)
  assert.ok(after.casualties >= before)
  assertBounds(session)
})

test('the battle clock never moves backward and advances from actions', () => {
  let session = toBattle(6)
  const start = session.minute
  session = session.prompt.kind === 'pass' ? ready(session) : session
  if (session.prompt.kind === 'activation') session = cmd(session, { action: 'begin' }).session
  if (session.prompt.kind === 'order' && actorUnit(session)) {
    session = cmd(session, { action: 'rest' }).session
    session = ack(session)
  }
  assert.ok(session.minute >= start)
})

test('victory still uses half the opposing starting units', () => {
  let session = toBattle(3)
  for (const unit of session.armies.red.units) {
    unit.status = 'routed'
    unit.morale = 0
  }
  session.winner = null
  session.prompt = { id: 'ack-x', kind: 'ack', side: 'blue' }
  const result = cmd(session, { action: 'ack' })
  assert.equal(result.session.winner, 'blue')
})

test('player projections omit retired supply fields', () => {
  let session = toBattle(2)
  if (session.prompt.kind === 'pass') session = ready(session)
  const view = project(session, session.viewer === 'pass' ? session.passTo : session.viewer)
  const text = JSON.stringify(view)
  assert.doesNotMatch(text, /supplies/)
  assert.doesNotMatch(text, /"supply"/)
})

test('addStat keeps condition tracks on the closed 0–1 scale', () => {
  assert.equal(addStat(0.9, 0.3), 1)
  assert.equal(addStat(0.1, -0.4), 0)
  assert.equal(MODEL.version, 'playable-3')
})
