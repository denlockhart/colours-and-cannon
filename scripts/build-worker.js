import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'

const dist = join(import.meta.dirname, '..', 'dist')
const template = readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8')
const files = readdirSync(dist, { recursive: true })
  .filter(file => !['sw.js', '_headers', '_redirects'].includes(file))
  .filter(file => statSync(join(dist, file)).isFile())
  .sort()

if (!files.includes('index.html')) throw new Error('Missing dist/index.html. Build the app first.')

const hash = createHash('sha256').update(template)
const paths = files.map(file => {
  const bytes = readFileSync(join(dist, file))
  hash.update(JSON.stringify([file, bytes.length])).update(bytes)
  // Precache the canonical URL to avoid redirect responses on offline navigation.
  return file === 'index.html' ? '/' : '/' + file.split(sep).map(encodeURIComponent).join('/')
})

const worker = template
  .replace('__VERSION__', hash.digest('hex').slice(0, 16))
  .replace('__PATHS__', () => JSON.stringify(paths))

writeFileSync(join(dist, 'sw.js'), worker)
