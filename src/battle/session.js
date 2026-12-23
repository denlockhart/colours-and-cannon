import { migrateSession } from '../engine/migrate.js'

const DB_NAME = 'colours-and-cannon'
const STORE = 'sessions'
const META = 'meta'
const LEGACY_KEY = 'current'
const FALLBACK = 'cc.battles'
const FALLBACK_LEGACY = 'cc.battle'
const CURRENT = 'currentId'

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, 2)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

function reqValue(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function withDb(mode, fn) {
  const db = await openDb()
  try {
    return await fn(db, mode)
  } finally {
    db.close()
  }
}

function fallbackRead() {
  try {
    const list = JSON.parse(localStorage.getItem(FALLBACK))
    if (Array.isArray(list)) return list.map(migrateSession)
  } catch { /* ignore */ }
  try {
    const legacy = JSON.parse(localStorage.getItem(FALLBACK_LEGACY))
    return legacy ? [migrateSession(legacy)] : []
  } catch {
    return []
  }
}

function fallbackWrite(list, currentId) {
  localStorage.setItem(FALLBACK, JSON.stringify(list))
  if (currentId) localStorage.setItem(CURRENT, currentId)
  else localStorage.removeItem(CURRENT)
  localStorage.removeItem(FALLBACK_LEGACY)
}

export async function listBattles() {
  try {
    const records = await withDb('readonly', async db => {
      const tx = db.transaction([STORE, META], 'readonly')
      const store = tx.objectStore(STORE)
      const all = await reqValue(store.getAll())
      const keys = await reqValue(store.getAllKeys())
      await txDone(tx)
      return keys.map((key, i) => ({ key, value: all[i] }))
    })
    const battles = records
      .filter(item => item.key !== LEGACY_KEY && item.value)
      .map(item => migrateSession(item.value))
    const legacy = records.find(item => item.key === LEGACY_KEY)?.value
    if (legacy && !battles.some(item => item.battleId === legacy.battleId)) {
      const migrated = migrateSession(legacy)
      await saveBattle(migrated)
      battles.push(migrated)
    }
    return battles.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  } catch {
    return fallbackRead().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  }
}

export async function loadBattle(id) {
  const battles = await listBattles()
  if (id) return battles.find(item => item.battleId === id) || null
  return loadSession()
}

export async function loadSession() {
  try {
    const currentId = await withDb('readonly', async db => {
      const tx = db.transaction(META, 'readonly')
      const value = await reqValue(tx.objectStore(META).get(CURRENT))
      await txDone(tx)
      return value || null
    })
    if (currentId) {
      const battle = await loadBattle(currentId)
      if (battle) return battle
    }
    const battles = await listBattles()
    return battles.find(item => !item.winner) || battles[0] || null
  } catch {
    const battles = fallbackRead()
    const currentId = localStorage.getItem(CURRENT)
    return battles.find(item => item.battleId === currentId) || battles.find(item => !item.winner) || battles[0] || null
  }
}

export async function saveBattle(session) {
  const record = migrateSession(session)
  record.updatedAt = Date.now()
  try {
    await withDb('readwrite', async db => {
      const tx = db.transaction([STORE, META], 'readwrite')
      tx.objectStore(STORE).put(record, record.battleId)
      tx.objectStore(META).put(record.battleId, CURRENT)
      tx.objectStore(STORE).delete(LEGACY_KEY)
      await txDone(tx)
    })
  } catch {
    const list = fallbackRead().filter(item => item.battleId !== record.battleId)
    list.push(record)
    fallbackWrite(list, record.battleId)
  }
  return record
}

export async function saveSession(session) {
  if (!session) {
    await clearSession()
    return null
  }
  return saveBattle(session)
}

export async function renameBattle(id, name) {
  const battle = await loadBattle(id)
  if (!battle) throw new Error('That battle is not on this device.')
  battle.name = String(name || '').trim() || battle.name
  return saveBattle(battle)
}

export async function deleteBattle(id) {
  try {
    await withDb('readwrite', async db => {
      const tx = db.transaction([STORE, META], 'readwrite')
      tx.objectStore(STORE).delete(id)
      const current = await reqValue(tx.objectStore(META).get(CURRENT))
      if (current === id) tx.objectStore(META).delete(CURRENT)
      await txDone(tx)
    })
  } catch {
    const list = fallbackRead().filter(item => item.battleId !== id)
    const currentId = localStorage.getItem(CURRENT)
    fallbackWrite(list, currentId === id ? null : currentId)
  }
}

export async function clearSession() {
  const current = await loadSession()
  if (current?.battleId) await deleteBattle(current.battleId)
}

export function sessionMeta(session) {
  if (!session) return null
  return {
    battleId: session.battleId,
    name: session.name,
    year: session.year,
    minute: session.minute,
    phase: session.phase,
    winner: session.winner,
    blue: session.armies?.blue?.armyId,
    red: session.armies?.red?.armyId,
    updatedAt: session.updatedAt,
  }
}
