/** Mulberry32. Same seed always yields the same sequence. */
export function createRng(seed) {
  let state = (Number(seed) >>> 0) || 1
  function next() {
    state |= 0
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  next.state = () => state
  next.restore = value => { state = value >>> 0 }
  return next
}

export function randomSeed() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    return buf[0] || 1
  }
  return (Date.now() >>> 0) || 1
}
