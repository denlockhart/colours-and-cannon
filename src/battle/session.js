const DB_NAME = 'colours-and-cannon'
const STORE = 'sessions'
const KEY = 'current'
const FALLBACK = 'cc.battle'

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function loadSession() {
  try {
    const db = await openDb()
    const value = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).get(KEY)
      req.onsuccess = () => resolve(req.result ?? null)
      req.onerror = () => reject(req.error)
    })
    db.close()
    return value
  } catch {
    try { return JSON.parse(localStorage.getItem(FALLBACK)) }
    catch { return null }
  }
}

export async function saveSession(session) {
  const record = session ? structuredClone(session) : null
  try {
    const db = await openDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      if (record) tx.objectStore(STORE).put(record, KEY)
      else tx.objectStore(STORE).delete(KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
    db.close()
  } catch {
    try {
      if (record) localStorage.setItem(FALLBACK, JSON.stringify(record))
      else localStorage.removeItem(FALLBACK)
    } catch {
      throw new Error('The battle could not be saved on this device.')
    }
  }
}

export async function clearSession() {
  await saveSession(null)
}

export function sessionMeta(session) {
  if (!session) return null
  return {
    year: session.year,
    minute: session.minute,
    phase: session.phase,
    winner: session.winner,
    blue: session.armies?.blue?.armyId,
    red: session.armies?.red?.armyId,
  }
}
