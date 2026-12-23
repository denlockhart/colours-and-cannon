import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chapters } from '../../src/rules.js'
import { reference } from '../../src/reference.js'
import {
  FIRE_ORDERS, UNIT_ACTIONS, UNIT_TYPES, UNITS, applyCommand, createSession,
  displayPercent, displayTen, formatPercent, legalFireOrders, project, quantizeStat,
  statusBand, unitActions,
} from '../../src/engine/index.js'
import { ack, cmd, ready, sampleBattle, toBattle } from './helpers.js'

const rulesText = chapters.map(chapter => chapter.body).join('\n') + JSON.stringify(reference)

test('rule 1: regiment scale and independent skirmishers', () => {
  assert.match(rulesText, /entrances|1, 2, 3 and 4|entrance 1/)
  assert.match(rulesText, /regiment scale/)
  assert.match(rulesText, /Skirmishers/)
  assert.equal(UNIT_TYPES.skirmisher.scale, 'independent')
  assert.equal(UNIT_TYPES.foot.scale, 'regiment')
  assert.ok(UNITS.some(unit => unit.type === 'skirmisher' && unit.scale === 'independent'))
  assert.ok(UNITS.some(unit => unit.type === 'foot' && unit.scale === 'regiment'))
  const session = sampleBattle()
  const skirmisher = session.armies.blue.units.find(unit => unit.type === 'skirmisher')
  const foot = session.armies.blue.units.find(unit => unit.type === 'foot')
  assert.equal(skirmisher.scale, 'independent')
  assert.equal(foot.scale, 'regiment')
  assert.notEqual(skirmisher.profileId, foot.profileId)
})

test('rule 2: only light fire and volley fire remain', () => {
  assert.deepEqual(legalFireOrders(), ['lightFire', 'volleyFire'])
  assert.deepEqual(FIRE_ORDERS, ['lightFire', 'volleyFire'])
  assert.equal(UNIT_ACTIONS.includes('sustainedFire'), false)
  assert.doesNotMatch(rulesText, /Sustained Fire/)
  const session = toBattle()
  const unit = session.armies.blue.units[0]
  const actions = unitActions(session, unit).map(item => item.id)
  assert.deepEqual(actions.filter(id => id.toLowerCase().includes('fire')), ['lightFire', 'volleyFire'])
})

test('rule 3: march move has no distance-from-enemy requirement', () => {
  assert.match(rulesText, /no minimum distance from the enemy/)
  assert.match(rulesText, /how many inches the unit can move/)
  assert.doesNotMatch(rulesText, /12 inches/)
  const session = toBattle()
  let next = session.prompt?.kind === 'pass' ? ready(session) : session
  if (next.prompt.kind === 'activation') {
    next = cmd(next, { action: 'begin' }).session
  }
  const march = unitActions(next, next.armies[next.prompt.side].units.find(unit => unit.id === next.prompt.actor) || next.armies.blue.units[0])
    .find(item => item.id === 'marchMove')
  assert.equal(march.available, true)
  assert.doesNotMatch(march.reason || '', /12/)
})

test('rule 4: stats stay on a 0–1 scale and display as 1–10 figures', () => {
  assert.equal(quantizeStat(1.4), 1)
  assert.equal(quantizeStat(-0.2), 0)
  assert.equal(quantizeStat(0.746), 0.75)
  assert.equal(displayPercent(0.746), 75)
  assert.equal(formatPercent(0.5), '50%')
  assert.equal(displayTen(0), 1)
  assert.equal(displayTen(0.5), 6)
  assert.equal(displayTen(1), 10)
  const session = sampleBattle()
  for (const unit of session.armies.blue.units) {
    for (const key of ['bravery', 'training', 'intensity', 'ranged', 'melee', 'morale', 'energy', 'casualties']) {
      assert.ok(unit[key] >= 0 && unit[key] <= 1, key)
      assert.equal(unit[key], quantizeStat(unit[key]))
    }
  }
})

test('rule 5: status bands cover the four colours', () => {
  assert.equal(statusBand(1), 'green')
  assert.equal(statusBand(0.75), 'green')
  assert.equal(statusBand(0.74), 'yellow')
  assert.equal(statusBand(0.50), 'yellow')
  assert.equal(statusBand(0.49), 'red')
  assert.equal(statusBand(0.25), 'red')
  assert.equal(statusBand(0.24), 'dark-red')
  assert.equal(statusBand(0), 'dark-red')
  assert.equal(statusBand(0.10, { invert: true }), 'green')
  assert.equal(statusBand(0.90, { invert: true }), 'dark-red')
})

test('rule 6: ammunition is absent from rules, state and projections', () => {
  assert.doesNotMatch(rulesText, /ammunition/i)
  const session = sampleBattle()
  const raw = JSON.stringify(session)
  assert.doesNotMatch(raw, /ammunition/i)
  const view = JSON.stringify(project(ready(session), 'blue'))
  assert.doesNotMatch(view, /ammunition/i)
  for (const unit of session.armies.blue.units) {
    assert.equal('ammunition' in unit, false)
  }
})

test('rule 7: rest recovers both morale and energy', () => {
  assert.match(rulesText, /recover(?:s)? morale and energy/)
  let session = toBattle()
  session = session.prompt?.kind === 'pass' ? ready(session) : session
  const actorId = session.prompt.actor
  const unit = [...session.armies.blue.units, ...session.armies.red.units].find(item => item.id === actorId)
  if (!unit) return
  unit.morale = 0.40
  unit.energy = 0.40
  session = cmd(session, { action: 'begin' }).session
  const before = { morale: unit.morale, energy: unit.energy }
  const result = cmd(session, { action: 'rest' })
  assert.equal(result.error, undefined)
  const rested = [...result.session.armies.blue.units, ...result.session.armies.red.units].find(item => item.id === actorId)
  assert.ok(rested.morale > before.morale)
  assert.ok(rested.energy > before.energy)
})

test('source files contain no sustained fire or ammunition tracking', () => {
  const files = [
    'src/rules.js', 'src/reference.js', 'src/engine/engine.js', 'src/engine/model.js',
    'src/battle/ui.js', 'docs/design.md', 'docs/gameplay.md', 'docs/model.md',
  ]
  for (const file of files) {
    let text
    try { text = readFileSync(file, 'utf8') } catch { continue }
    assert.doesNotMatch(text, /Sustained Fire/, file)
    assert.doesNotMatch(text, /ammunition/i, file)
  }
  for (const file of ['src/rules.js', 'src/reference.js', 'src/engine/engine.js', 'src/engine/model.js', 'src/battle/ui.js']) {
    const text = readFileSync(file, 'utf8')
    assert.doesNotMatch(text, /\bSupply\b/, file)
    assert.doesNotMatch(text, /supplies/, file)
  }
})
