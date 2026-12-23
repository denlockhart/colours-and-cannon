/** Two player dice plus one hidden die. Totals use 3d6. */

export function d6(rng) {
  return 1 + Math.floor(rng() * 6)
}

export function rollPlayerDice(rng) {
  return [d6(rng), d6(rng)]
}

export function hiddenDie(rng) {
  return d6(rng)
}

export function resolveRoll({ playerDice, playerTotal, rng }) {
  let visible
  if (Array.isArray(playerDice) && playerDice.length === 2) {
    visible = playerDice.map(n => clampFace(n))
    if (visible.some(n => n == null)) throw Object.assign(new Error('Invalid player dice'), { code: 'invalid-dice' })
  } else if (playerTotal != null) {
    const total = Number(playerTotal)
    if (!Number.isInteger(total) || total < 2 || total > 12) {
      throw Object.assign(new Error('Enter a physical 2d6 total from 2 to 12.'), { code: 'invalid-dice' })
    }
    visible = splitTotal(total)
  } else {
    visible = rollPlayerDice(rng)
  }
  const hidden = hiddenDie(rng)
  const visibleTotal = visible[0] + visible[1]
  return {
    playerDice: visible,
    visibleTotal,
    hidden,
    total: visibleTotal + hidden,
  }
}

function clampFace(n) {
  const face = Number(n)
  if (!Number.isInteger(face) || face < 1 || face > 6) return null
  return face
}

/** Reconstruct a legal pair for a physical total without revealing extra information. */
function splitTotal(total) {
  const first = Math.min(6, Math.max(1, total - 6))
  return [first, total - first]
}

/** All 216 equally likely (player, player, hidden) triples. */
export function enumerateTriples() {
  const triples = []
  for (let a = 1; a <= 6; a++) {
    for (let b = 1; b <= 6; b++) {
      for (let c = 1; c <= 6; c++) triples.push([a, b, c])
    }
  }
  return triples
}

export function tripleDistribution() {
  const counts = Array(19).fill(0)
  for (const [a, b, c] of enumerateTriples()) counts[a + b + c] += 1
  return counts
}
