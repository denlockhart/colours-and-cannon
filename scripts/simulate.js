#!/usr/bin/env node
/** Seeded battle runner. Uses the player engine. Not imported by the player app. */

import { readFileSync, writeFileSync } from 'node:fs'
import { applyCommand, createSession, moveAllowance } from '../src/engine/index.js'
import { inspect } from '../src/engine/inspect.js'

function arg(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

function draft(side, spec) {
  return {
    side,
    armyId: spec.armyId,
    leaders: spec.leaders,
    units: spec.units,
    conditions: spec.conditions || { energy: 'wellRested', casualties: 'minor' },
    confirmed: true,
  }
}

function cmd(session, partial) {
  return applyCommand(session, {
    submissionId: partial.submissionId || `cli-${session.revision}-${partial.action || 'x'}`,
    expectedRevision: session.revision,
    promptId: session.prompt?.id,
    side: session.prompt?.side,
    actor: session.prompt?.actor,
    ...partial,
  })
}

function auto(session) {
  const prompt = session.prompt
  if (!prompt) return { session, done: true }
  if (prompt.kind === 'pass') return cmd(session, { action: 'ready' })
  if (prompt.kind === 'ack') return cmd(session, { action: 'ack' })
  if (prompt.kind === 'entrances') {
    const entrances = Object.fromEntries(prompt.units.map((unit, i) => [unit.id, String((i % 4) + 1)]))
    return cmd(session, { action: 'lockEntrances', facts: { entrances } })
  }
  if (prompt.kind === 'entry') {
    const unit = [...session.armies.blue.units, ...session.armies.red.units].find(item => item.id === prompt.actor)
    return cmd(session, { action: 'marchMove', facts: { distanceInches: Math.min(8, moveAllowance(unit, 'marchMove')) } })
  }
  if (prompt.kind === 'activation') return cmd(session, { action: 'begin' })
  if (prompt.kind === 'order') {
    const prefer = ['volleyFire', 'charge', 'lightFire', 'standardMove', 'rest', 'leave', 'leaderMove']
    const action = prefer.find(id => prompt.actions?.some(item => item.id === id && item.available))
      || prompt.actions?.find(item => item.available)?.id
    return cmd(session, { action })
  }
  if (prompt.kind === 'facts') {
    if (['marchMove', 'standardMove', 'fastMove', 'charge'].includes(prompt.action)) {
      const unit = [...session.armies.blue.units, ...session.armies.red.units].find(item => item.id === prompt.actor)
      const allowance = prompt.allowance ?? moveAllowance(unit, prompt.action)
      const target = prompt.enemies?.[0]
      return cmd(session, {
        action: prompt.action,
        facts: {
          distanceInches: Math.min(6, allowance),
          pathClear: true,
          targetId: target?.id,
          facing: 'frontal',
        },
      })
    }
    if (prompt.action === 'strategize') return cmd(session, { action: 'strategize', facts: {} })
    const target = prompt.enemies?.[0] || prompt.friends?.[0]
    return cmd(session, {
      action: prompt.action,
      facts: { targetId: target?.id, rangeInches: 12, cover: 'none', distanceInches: 8, facing: 'frontal', enemyCloser: false },
    })
  }
  if (prompt.kind === 'dice') return cmd(session, { action: 'roll', facts: { playerTotal: 7 } })
  if (prompt.kind === 'defend') return cmd(session, { action: 'decline' })
  if (prompt.kind === 'result') return { session, done: true }
  return { session, error: 'Unhandled prompt ' + prompt.kind }
}

function runOnce(scenario, seed) {
  let session = createSession({
    year: scenario.year,
    seed,
    blue: draft('blue', scenario.blue),
    red: draft('red', scenario.red),
  })
  const log = []
  for (let step = 0; step < (scenario.stepLimit || 4000); step++) {
    if (session.winner) {
      return { status: 'complete', winner: session.winner, minute: session.minute, seed, log, inspect: inspect(session) }
    }
    const result = auto(session)
    if (result.error) return { status: 'invalid', error: result.error, seed, log }
    session = result.session
    log.push({ revision: session.revision, minute: session.minute, prompt: session.prompt?.kind, winner: session.winner })
  }
  return { status: 'unfinished', seed, minute: session.minute, log }
}

const scenarioPath = arg('--scenario', 'fixtures/scenario.json')
const scenario = JSON.parse(readFileSync(scenarioPath, 'utf8'))
const seed = Number(arg('--seed', scenario.seed || 1))
const runs = Number(arg('--runs', scenario.runs || 1))
const results = []
for (let i = 0; i < runs; i++) results.push(runOnce(scenario, seed + i))
const summary = {
  scenario: scenario.id,
  runs,
  complete: results.filter(item => item.status === 'complete').length,
  unfinished: results.filter(item => item.status === 'unfinished').length,
  invalid: results.filter(item => item.status === 'invalid').length,
  results,
}
const out = arg('--out')
if (out) writeFileSync(out, JSON.stringify(summary, null, 2))
console.log(JSON.stringify({ ...summary, results: results.map(({ log, inspect, ...rest }) => rest) }, null, 2))
if (summary.invalid) process.exitCode = 1
