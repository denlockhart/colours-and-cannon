import { applyCommand, createSession, moveAllowance } from '../../src/engine/index.js'

export function sampleDraft(side, armyId, leaders, units) {
  return {
    side,
    armyId,
    leaders,
    units,
    conditions: { energy: 'wellRested', casualties: 'minor' },
    confirmed: true,
  }
}

export function sampleBattle(seed = 7) {
  return createSession({
    year: 1815,
    seed,
    blue: sampleDraft('blue', 'france', ['napoleon', 'ney'], { 'fr-line': 2, 'fr-voltigeur': 1 }),
    red: sampleDraft('red', 'britain', ['wellington', 'picton'], { 'br-line': 2, 'br-rifle': 1 }),
  })
}

export function cmd(session, partial) {
  return applyCommand(session, {
    submissionId: partial.submissionId || `s-${session.revision}-${partial.action || 'x'}`,
    expectedRevision: session.revision,
    promptId: session.prompt?.id,
    side: session.prompt?.side,
    actor: session.prompt?.actor,
    ...partial,
  })
}

export function ready(session) {
  const result = cmd(session, { action: 'ready' })
  if (result.error) throw new Error(result.error)
  return result.session
}

export function ack(session) {
  if (session.prompt?.kind !== 'ack') return session
  const result = cmd(session, { action: 'ack' })
  if (result.error) throw new Error(result.error)
  return result.session
}

export function lockEntrances(session, entrance = '1') {
  let next = session.prompt?.kind === 'pass' ? ready(session) : session
  const entrances = Object.fromEntries(next.prompt.units.map(unit => [unit.id, entrance]))
  const result = cmd(next, { action: 'lockEntrances', facts: { entrances } })
  if (result.error) throw new Error(result.error)
  return ack(result.session)
}

export function enterAll(session) {
  let next = session
  while (next.phase === 'entry' || next.prompt?.kind === 'pass' || next.prompt?.kind === 'entry' || next.prompt?.kind === 'ack') {
    if (next.phase === 'battle' && next.prompt?.kind !== 'ack' && next.prompt?.kind !== 'pass') break
    if (next.prompt?.kind === 'pass') next = ready(next)
    else if (next.prompt?.kind === 'ack') next = ack(next)
    else if (next.prompt?.kind === 'entry') {
      const unit = [...next.armies.blue.units, ...next.armies.red.units].find(item => item.id === next.prompt.actor)
      const allowance = moveAllowance(unit, 'marchMove')
      const result = cmd(next, { action: 'marchMove', facts: { distanceInches: Math.min(8, allowance) } })
      if (result.error) throw new Error(result.error)
      next = result.session
    } else break
    if (next.winner) break
  }
  return next
}

export function toBattle(seed = 7) {
  let session = sampleBattle(seed)
  session = lockEntrances(session, '1')
  session = lockEntrances(session, '2')
  return enterAll(session)
}
