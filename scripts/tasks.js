import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const repo = 'megazear7/colours-and-cannon'
const taskId = /^(RULE|MECH|APP|SIM|PROJ)-\d{3,}$/

// Parse only the two task tables. Keep priority in the same order readers see.
export function parseLedger(markdown) {
  const tasks = new Map()
  let inTable = false
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('| ID | State | Needs |')) {
      inTable = true
      continue
    }
    if (!line.trim() || line.startsWith('#')) inTable = false
    if (!inTable || line.startsWith('| ---')) continue
    const cells = line.split('|').map(cell => cell.trim())
    const [, id, state, needs, task, check] = cells
    if (cells.length !== 7 || cells[0] || cells[6] || !task || !check || !taskId.test(id)) {
      throw Error('Invalid task row: ' + line)
    }
    if (tasks.has(id)) throw Error('Duplicate ID: ' + id)
    if (!['done', 'todo', 'blocked'].includes(state)) throw Error('Invalid state for ' + id)
    const dependencies = needs === '-' ? [] : needs.split(/,\s*/)
    tasks.set(id, { id, state, dependencies, task, check })
  }
  if (!tasks.size) throw Error('No tasks found in TASKS.md')

  const visited = new Set()
  function visit(id, path = []) {
    if (visited.has(id)) return
    if (path.includes(id)) throw Error('Dependency cycle: ' + [...path, id].join(' -> '))
    const item = tasks.get(id)
    if (!item) throw Error('Unknown dependency: ' + [...path, id].join(' -> '))
    for (const dependency of item.dependencies) {
      visit(dependency, [...path, id])
      if (item.state === 'done' && tasks.get(dependency).state !== 'done') {
        throw Error(id + ' marked done before ' + dependency)
      }
    }
    visited.add(id)
  }
  for (const id of tasks.keys()) visit(id)
  return tasks
}

export function claims({ title, body }) {
  const visible = (title + '\n' + (body ?? '')).replace(/<!--[\s\S]*?-->/g, '')
  return new Set(visible.match(/\b(?:RULE|MECH|APP|SIM|PROJ)-\d+\b/g) ?? [])
}

export function checkPR(tasks, pr, base = new Map()) {
  const ids = claims(pr)
  if (!ids.size) throw Error('List the task IDs in the PR title or description.')
  for (const id of ids) {
    if (!tasks.has(id)) throw Error('Unknown PR task: ' + id)
  }
  for (const id of base.keys()) {
    if (!tasks.has(id)) throw Error('Keep existing IDs in TASKS.md: ' + id)
  }
  for (const id of ids) {
    if (base.has(id) && JSON.stringify(base.get(id)) === JSON.stringify(tasks.get(id))) {
      throw Error('Update the claimed task in TASKS.md with progress or evidence: ' + id)
    }
  }
  for (const { id, state } of tasks.values()) {
    if (base.size && state === 'done' && base.get(id)?.state !== 'done' && !ids.has(id)) {
      throw Error('Completed task missing from PR title or description: ' + id)
    }
  }
}

export function recommend(tasks, prs) {
  const claimed = new Set(prs.flatMap(pr => [...claims(pr)]))
  return [...tasks.values()].find(t =>
    t.state === 'todo' && !claimed.has(t.id) &&
    t.dependencies.every(id => tasks.get(id).state === 'done' && !claimed.has(id)))
}

function run(command, ...args) {
  return execFileSync(command, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trim()
}

function ledgerAt(commit) {
  if (!run('git', 'ls-tree', '--name-only', commit, '--', 'TASKS.md')) return undefined
  return parseLedger(run('git', 'show', commit + ':TASKS.md'))
}

function next(local) {
  // The base branch is authoritative even if this checkout already marks a task done.
  const sha = run('gh', 'api', 'repos/' + repo + '/commits/main', '--jq', '.sha')
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Cannot determine the current main commit.')
  const tasks = ledgerAt(sha)
  if (!tasks) console.warn('TASKS.md is new in this branch. Using the proposed queue until it merges.')
  const pages = run('gh', 'api', '--paginate', 'repos/' + repo + '/pulls?state=open&per_page=100',
    '--jq', 'map({number,title,body,draft}) | @json')
  const prs = pages.split('\n').flatMap(line => JSON.parse(line))
  console.log('Open PRs including drafts: ' + prs.length)
  for (const pr of prs) {
    const ids = [...claims(pr)].join(', ') || 'no IDs — check scope manually'
    console.log('#' + pr.number, pr.draft ? '(draft)' : '', pr.title, '—', ids)
  }
  const item = recommend(tasks ?? local, prs)
  if (item) {
    console.log('\nNext candidate after checking for overlap: ' + item.id + ' — ' + item.task)
    console.log(item.check)
  } else {
    console.log('No unclaimed task is ready. Review outstanding PRs and blocked rows in TASKS.md.')
  }
}

function main() {
  const tasks = parseLedger(readFileSync('TASKS.md', 'utf8'))
  if (process.argv[2] === 'next') return next(tasks)
  if (process.argv[2] === 'pr') {
    const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
    checkPR(tasks, pr, ledgerAt(pr.base.sha))
  }
  console.log(tasks.size + ' tasks validated.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    if (process.argv[2] === 'next') {
      console.error('Selection stopped. Fetch origin/main and verify GitHub CLI access, or follow AGENTS.md manually.')
    }
    process.exitCode = 1
  }
}
