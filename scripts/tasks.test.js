import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseLedger, recommend, checkPR } from './tasks.js'

const ledger = (...rows) => parseLedger([
  '| ID | State | Needs | Task | Check |',
  ...rows.map(row => '| ' + row + ' | Work | Verify |')
].join('\n'))
const first = 'RULE-001 | todo | -'
const tasks = ledger(first, 'APP-001 | todo | RULE-001', 'MECH-001 | blocked | -', 'SIM-001 | todo | -')

test('skip drafts, blocked tasks and unfinished dependencies in queue order', () => {
  assert.equal(recommend(tasks, []).id, 'RULE-001')
  assert.equal(recommend(tasks, [{ title: 'Draft', draft: true, body: 'RULE-001' }]).id, 'SIM-001')
  assert.equal(recommend(tasks, [{ title: 'RULE-001 SIM-001' }]), undefined)
  const ready = ledger('RULE-001 | done | -', 'APP-001 | todo | RULE-001')
  assert.equal(recommend(ready, []).id, 'APP-001')
  assert.equal(recommend(ready, [{ title: 'Revisit RULE-001' }]), undefined)
})

test('reject duplicate IDs and invalid dependency graphs', () => {
  assert.throws(() => ledger(first, first), /Duplicate ID/)
  assert.throws(() => ledger('APP-001 | todo | RULE-001'), /Unknown dependency/)
  assert.throws(() => ledger('APP-001 | todo | APP-001'), /Dependency cycle/)
  assert.throws(() => ledger(first, 'APP-001 | done | RULE-001'), /marked done before/)
})

test('require visible, known PR IDs in either field', () => {
  checkPR(tasks, { title: '[RULE-001]', body: null })
  checkPR(tasks, { title: 'Work', body: 'APP-001' })
  assert.throws(() => checkPR(tasks, { title: 'Work', body: '<!-- SIM-001 -->' }), /List the task IDs/)
  assert.throws(() => checkPR(tasks, { title: 'APP-999' }), /Unknown PR task/)
})

test('retain IDs and disclose every completed task', () => {
  assert.throws(() => checkPR(ledger(first), { title: 'RULE-001' }, tasks), /Keep existing IDs/)
  const updated = ledger('RULE-001 | done | -', 'SIM-001 | done | -')
  assert.throws(() => checkPR(updated, { title: 'RULE-001' }, ledger(first)), /Completed task missing/)
})

test('every claimed ID needs its own progress update even on a draft', () => {
  const base = ledger(first, 'SIM-001 | todo | -')
  const pr = { title: 'RULE-001 SIM-001', draft: true }
  const partial = ledger('RULE-001 | done | -', 'SIM-001 | todo | -')
  assert.throws(() => checkPR(partial, pr, base), /Update the claimed task.*SIM-001/)
  const updated = ledger('RULE-001 | done | -', 'SIM-001 | todo | RULE-001')
  checkPR(updated, pr, base)
})
