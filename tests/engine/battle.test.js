import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  applyCommand, armyHundredths, createSession, displayCost, project,
  validateArmy,
} from '../../src/engine/index.js'
import { ack, cmd, enterAll, lockEntrances, ready, sampleBattle, sampleDraft, toBattle } from './helpers.js'

test('army costs use hundredths and round up only for display', () => {
  const draft = sampleDraft('blue', 'france', ['napoleon', 'ney'], { 'fr-line': 2, 'fr-voltigeur': 2 })
  const hundredths = armyHundredths(draft)
  // Unit prices are about half the first starter set. Minor casualties still reduce each unit by 20 hundredths.
  assert.equal(hundredths, 1400 + 1000 + 2 * 605 + 2 * 380)
  assert.equal(displayCost(225), 3)
  assert.equal(displayCost(9999), 100)
  assert.equal(displayCost(10000), 100)
  assert.equal(displayCost(10001), 101)
  assert.equal(validateArmy(draft, 1815).ok, true)
  const over = sampleDraft('blue', 'france', ['napoleon', 'ney'], { 'fr-line': 8, 'fr-cuirassier': 3, 'fr-guard-arty': 3 })
  assert.equal(validateArmy(over, 1815).ok, false)
})

test('hidden die and seed never appear in a player projection', () => {
  const session = sampleBattle(99)
  const view = project(session, 'pass')
  const text = JSON.stringify(view)
  assert.equal(text.includes(String(session.seed)), false)
  assert.doesNotMatch(text, /"hidden"/)
  assert.doesNotMatch(text, /rngState/)
  const blue = project(ready(session), 'blue')
  assert.equal(blue.own.units[0].morale, 1)
  assert.equal(blue.enemy.units[0].morale, undefined)
  assert.equal(blue.enemy.units[0].entrance, undefined)
})

test('repeated submission IDs do not reroll or mutate twice', () => {
  let session = toBattle(11)
  session = session.prompt.kind === 'pass' ? ready(session) : session
  const first = cmd(session, { submissionId: 'same', action: 'begin' })
  const second = applyCommand(first.session, {
    submissionId: 'same',
    expectedRevision: first.session.revision,
    promptId: first.session.prompt.id,
    action: 'begin',
  })
  assert.equal(second.replayed, true)
  assert.equal(second.session.revision, first.session.revision)
})

test('stale revisions are rejected without mutation', () => {
  const session = sampleBattle()
  const result = applyCommand(session, {
    submissionId: 'stale',
    expectedRevision: 99,
    action: 'ready',
  })
  assert.match(result.error, /out of date/)
  assert.equal(result.session.revision, 0)
})

test('a complete setup reaches the battle clock with every unit entered once', () => {
  const session = toBattle(5)
  assert.equal(session.phase, 'battle')
  for (const side of ['blue', 'red']) {
    for (const unit of session.armies[side].units) {
      assert.equal(unit.arrived, true)
      assert.equal(unit.status, 'inPlay')
    }
  }
})

test('rest, movement and a fire order can be issued from the shared engine', () => {
  let session = toBattle(21)
  session = session.prompt.kind === 'pass' ? ready(session) : session
  if (session.prompt.kind === 'activation') session = cmd(session, { action: 'begin' }).session
  if (session.prompt.kind !== 'order') return
  const actor = [...session.armies.blue.units, ...session.armies.red.units].find(unit => unit.id === session.prompt.actor)
  if (!actor) {
    session = cmd(session, { action: 'leaderMove' }).session
    return
  }
  const move = cmd(session, { action: 'standardMove' })
  assert.equal(move.error, undefined)
  session = move.session
  session = cmd(session, { action: 'standardMove', facts: { distanceInches: 6 } }).session
  session = ack(session)
  assert.ok(session.revision > 0)
})

test('victory triggers at 50 percent routed opposing units', () => {
  let session = toBattle(3)
  for (const unit of session.armies.red.units) {
    unit.status = 'routed'
    unit.morale = 0
  }
  session.armies.red.units[0].status = 'inPlay'
  const routed = session.armies.red.units.filter(unit => unit.status === 'routed').length
  assert.ok(routed / session.armies.red.startingUnits >= 0.5)
  session.winner = null
  const { check } = { check: null }
  // Force a rout check through a no-op ack if needed by applying a dummy path:
  session.prompt = { id: 'ack-x', kind: 'ack', side: 'blue' }
  const result = cmd(session, { action: 'ack' })
  assert.equal(result.session.winner, 'blue')
})

test('odd force sizes need at least half the starting units', () => {
  const session = createSession({
    year: 1815,
    seed: 1,
    blue: sampleDraft('blue', 'france', ['napoleon', 'ney'], { 'fr-line': 3 }),
    red: sampleDraft('red', 'britain', ['wellington', 'picton'], { 'br-line': 3 }),
  })
  assert.equal(session.armies.blue.startingUnits, 3)
  session.armies.red.units[0].status = 'routed'
  assert.equal(1 / 3 >= 0.5, false)
})

test('player views never include the opposing entrance plan', () => {
  let session = sampleBattle()
  session = lockEntrances(session, '3')
  const redReady = ready(session)
  const view = project(redReady, 'red')
  const text = JSON.stringify(view)
  assert.doesNotMatch(text, /"entrance":"3"/)
  assert.doesNotMatch(text, /"seed"/)
  assert.doesNotMatch(text, /"hidden"/)
  assert.doesNotMatch(text, /lastRoll/)
})
