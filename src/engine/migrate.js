/** Migrate saved battles from schema 1 to the current schema.
 *
 * Entrance letters A–D become 1–4. Unknown cover becomes none. Costs already
 * stored on a locked army are left unchanged so a battle in progress is not
 * repriced. Schema 3 drops the retired Supply pool. Bookmarks and reader
 * preferences are untouched.
 */

import { SCHEMA_VERSION } from './numbers.js'

const LETTER_TO_NUMBER = { A: '1', B: '2', C: '3', D: '4', a: '1', b: '2', c: '3', d: '4' }

export function normalizeEntrance(value) {
  if (value == null || value === '') return null
  const raw = String(value)
  if (LETTER_TO_NUMBER[raw]) return LETTER_TO_NUMBER[raw]
  if (['1', '2', '3', '4'].includes(raw)) return raw
  return null
}

export function normalizeCover(value) {
  if (!value || value === 'unknown') return 'none'
  if (['none', 'light', 'medium', 'heavy'].includes(value)) return value
  return 'none'
}

export function migrateSession(session) {
  if (!session || typeof session !== 'object') return session
  const next = structuredClone(session)
  next.schema = SCHEMA_VERSION
  next.name = next.name || defaultBattleName(next)
  next.updatedAt = next.updatedAt || Date.now()
  next.createdAt = next.createdAt || next.updatedAt
  next.events = Array.isArray(next.events) ? next.events : []
  next.lastRoll = next.lastRoll || null
  if (next.armies) {
    for (const side of ['blue', 'red']) {
      const army = next.armies[side]
      if (!army) continue
      for (const unit of army.units || []) {
        unit.entrance = normalizeEntrance(unit.entrance)
        unit.cover = normalizeCover(unit.cover)
      }
      delete army.supplies
    }
  }
  if (next.pending?.facts?.cover) next.pending.facts.cover = normalizeCover(next.pending.facts.cover)
  if (next.pending?.action === 'supply' || next.prompt?.action === 'supply') {
    next.pending = null
    if (next.prompt?.kind === 'facts' || next.prompt?.kind === 'dice') {
      next.prompt = {
        id: next.prompt.id,
        kind: 'order',
        side: next.prompt.side,
        actor: next.prompt.actor,
        title: next.prompt.title || 'Orders',
        actions: [],
      }
    }
  }
  if (Array.isArray(next.prompt?.actions)) {
    next.prompt.actions = next.prompt.actions.filter(item => item.id !== 'supply')
  }
  return next
}

export function defaultBattleName(session) {
  const year = session?.year || ''
  const blue = session?.armies?.blue?.armyId || 'blue'
  const red = session?.armies?.red?.armyId || 'red'
  return `${year} ${blue} vs ${red}`.trim()
}

export function migrateBattleList(records) {
  return (records || []).map(migrateSession).filter(Boolean)
}
