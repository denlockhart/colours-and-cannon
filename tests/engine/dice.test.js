import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enumerateTriples, resolveRoll, tripleDistribution } from '../../src/engine/dice.js'
import { createRng } from '../../src/engine/rng.js'

test('enumerates all 216 equally likely triples', () => {
  const triples = enumerateTriples()
  assert.equal(triples.length, 216)
  const keys = new Set(triples.map(item => item.join(',')))
  assert.equal(keys.size, 216)
  const dist = tripleDistribution()
  assert.equal(dist[3], 1)
  assert.equal(dist[10], 27)
  assert.equal(dist[11], 27)
  assert.equal(dist[18], 1)
  assert.equal(dist.reduce((sum, n) => sum + n, 0), 216)
})

test('physical totals outside 2–12 are rejected and hidden die stays internal', () => {
  const rng = createRng(3)
  assert.throws(() => resolveRoll({ playerTotal: 1, rng }), /2 to 12/)
  assert.throws(() => resolveRoll({ playerTotal: 13, rng }), /2 to 12/)
  const roll = resolveRoll({ playerTotal: 8, rng: createRng(9) })
  assert.equal(roll.visibleTotal, 8)
  assert.ok(roll.hidden >= 1 && roll.hidden <= 6)
  assert.equal(roll.total, roll.visibleTotal + roll.hidden)
})

test('the same seed reproduces the same dice', () => {
  const a = resolveRoll({ rng: createRng(42) })
  const b = resolveRoll({ rng: createRng(42) })
  assert.deepEqual(a, b)
})
