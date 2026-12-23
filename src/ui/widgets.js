import { displayTen, statFill, statusBand } from '../engine/numbers.js'

export function toggleGroup({ name, legend, options, selected, labelledBy }) {
  return `<fieldset class="toggle-set" ${labelledBy ? `aria-labelledby="${labelledBy}"` : ''}>
    ${legend ? `<legend>${legend}</legend>` : ''}
    <div class="toggle-group" role="radiogroup" aria-label="${legend || name}">
      ${options.map(option => {
        const value = option.value ?? option
        const label = option.label ?? option
        const on = String(value) === String(selected)
        return `<button type="button" class="toggle ${on ? 'on' : ''}" role="radio" aria-checked="${on}"
          data-toggle="${name}" data-value="${value}">${label}</button>`
      }).join('')}
    </div>
  </fieldset>`
}

export function statusCircle(label, value, invert = false) {
  const band = statusBand(value, { invert })
  const ten = displayTen(invert ? 1 - value : value)
  const shown = invert ? displayTen(value) : ten
  return `<div class="stat">
    <span class="stat-circle ${band}" aria-label="${label} ${shown} of 10">${shown}</span>
    <span>${label}</span>
  </div>`
}

export function statRing(label, value, color) {
  const fill = statFill(value)
  const ten = displayTen(value)
  const pct = Math.round(fill * 1000) / 10
  return `<div class="stat">
    <span class="stat-ring" style="--fill:${pct}; --ring:${color}" aria-label="${label} ${ten} of 10">
      <span>${ten}</span>
    </span>
    <span>${label}</span>
  </div>`
}

export function routBar(view) {
  const rout = view.rout
  const colors = view.colors || {}
  const blue = colors.blue?.color || '#1d4e89'
  const red = colors.red?.color || '#7a1f2b'
  const bluePct = Math.round((rout.blueShare ?? 0.5) * 1000) / 10
  const redPct = Math.round((rout.redShare ?? 0.5) * 1000) / 10
  const grayPct = Math.max(0, Math.round((100 - bluePct - redPct) * 10) / 10)
  const label = `${rout.blueName}: ${rout.blueRouted} of ${rout.blueStart} routed, ${rout.blueLeft} remaining before defeat. ${rout.redName}: ${rout.redRouted} of ${rout.redStart} routed, ${rout.redLeft} remaining before defeat.`
  return `<div class="rout-track" role="img" aria-label="${label}">
    <span class="rout-side" style="width:${bluePct}%; background:${blue}"></span>
    <span class="rout-gap" style="width:${grayPct}%"></span>
    <span class="rout-side" style="width:${redPct}%; background:${red}"></span>
  </div>
  <p class="rout-caption">${rout.blueName} ${rout.blueRouted}/${rout.blueStart} · ${rout.redName} ${rout.redRouted}/${rout.redStart}</p>`
}

export function prefersReducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
}

export async function slideReplace(container, html, direction = 'forward') {
  if (!container) return
  const reduce = prefersReducedMotion()
  const outgoing = container.firstElementChild
  if (!outgoing || reduce) {
    container.innerHTML = html
    focusHeading(container)
    return
  }
  const hold = Math.max(container.offsetHeight, outgoing.offsetHeight)
  container.style.minHeight = hold + 'px'
  outgoing.classList.add('slide-out', direction === 'back' ? 'from-left' : 'from-right')
  await wait(180)
  container.innerHTML = html
  const incoming = container.firstElementChild
  incoming?.classList.add('slide-in', direction === 'back' ? 'from-left' : 'from-right')
  focusHeading(container)
  await wait(200)
  incoming?.classList.remove('slide-in', 'from-left', 'from-right')
  container.style.minHeight = ''
}

function focusHeading(container) {
  const heading = container.querySelector('h1, h2')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus({ preventScroll: true })
  }
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
