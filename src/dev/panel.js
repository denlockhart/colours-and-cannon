import { inspect } from '../engine/inspect.js'

export function mountDevPanel(host) {
  if (!host) return { update() {} }
  host.innerHTML = `<aside class="dev-panel" aria-label="Developer inspection" tabindex="0">
    <header>
      <h1>Developer view</h1>
      <p>Exact values, hidden dice and the engine log. This panel is not part of the player build.</p>
    </header>
    <div data-dev-body>Start or resume a battle to inspect it.</div>
  </aside>`
  const body = host.querySelector('[data-dev-body]')
  return {
    update(session) {
      if (!session) {
        body.innerHTML = '<p>No battle is loaded.</p>'
        return
      }
      const data = inspect(session)
      body.innerHTML = `
        <section>
          <h2>Session</h2>
          <dl class="dev-dl">
            <div><dt>Name</dt><dd>${esc(data.name)}</dd></div>
            <div><dt>Seed</dt><dd>${data.seed}</dd></div>
            <div><dt>RNG state</dt><dd>${data.rngState}</dd></div>
            <div><dt>Revision</dt><dd>${data.revision}</dd></div>
            <div><dt>Minute</dt><dd>${data.minute}</dd></div>
            <div><dt>Phase</dt><dd>${esc(data.phase)}</dd></div>
            <div><dt>Viewer</dt><dd>${esc(data.viewer)}</dd></div>
            <div><dt>Prompt</dt><dd>${esc(data.prompt?.kind)} · ${esc(data.prompt?.id)}</dd></div>
          </dl>
        </section>
        <section>
          <h2>Last roll</h2>
          ${data.lastRoll ? `<dl class="dev-dl">
            <div><dt>Action</dt><dd>${esc(data.lastRoll.action)}</dd></div>
            <div><dt>Player dice</dt><dd>${(data.lastRoll.playerDice || []).join(', ')}</dd></div>
            <div><dt>Visible total</dt><dd>${data.lastRoll.visibleTotal}</dd></div>
            <div><dt>Hidden die</dt><dd>${data.lastRoll.hidden}</dd></div>
            <div><dt>3d6 total</dt><dd>${data.lastRoll.total}</dd></div>
            <div><dt>Quality</dt><dd>${format(data.lastRoll.quality)}</dd></div>
            <div><dt>Seed</dt><dd>${data.lastRoll.seed}</dd></div>
          </dl>` : '<p>No attack or Rally roll yet.</p>'}
        </section>
        ${armyBlock(data.armies.blue)}
        ${armyBlock(data.armies.red)}
        <section>
          <h2>Engine log</h2>
          <ol class="dev-log">${(data.events || []).slice().reverse().map(item =>
            `<li><span>${item.minute} min · ${esc(item.kind)}</span> ${esc(item.text)}</li>`).join('')}</ol>
        </section>`
    },
  }
}

function armyBlock(army) {
  return `<section>
    <h2>${esc(army.armyName)} · ${esc(army.side)}</h2>
    <p>Points ${army.hundredths} hundredths · reserves ${army.reserves} · supplies ${army.supplies}</p>
    ${army.units.map(unit => `<article class="dev-card">
      <strong>${esc(unit.label)}</strong> · ${esc(unit.status)} · entrance ${esc(unit.entrance ?? '—')}
      <table>
        <tbody>
          ${row('Morale', unit.morale, unit.percents.morale)}
          ${row('Energy', unit.energy, unit.percents.energy)}
          ${row('Casualties', unit.casualties, unit.percents.casualties)}
          ${row('Bravery', unit.bravery, unit.percents.bravery)}
          ${row('Training', unit.training, unit.percents.training)}
          ${row('Intensity', unit.intensity, unit.percents.intensity)}
          ${row('Ranged', unit.ranged, unit.percents.ranged)}
          ${row('Melee', unit.melee, unit.percents.melee)}
          <tr><th>Cover</th><td>${esc(unit.cover)}</td><td></td></tr>
          <tr><th>Next</th><td>${unit.nextMinute}</td><td></td></tr>
        </tbody>
      </table>
    </article>`).join('')}
    ${army.leaders.map(leader => `<article class="dev-card">
      <strong>${esc(leader.label)}</strong> · ${esc(leader.health)} · ${esc(leader.status)}
      <table>
        <tbody>
          ${row('Leadership', leader.leadership, leader.percents.leadership)}
          ${row('Strategy', leader.strategy, leader.percents.strategy)}
          ${row('Courage', leader.courage, leader.percents.courage)}
          <tr><th>Next</th><td>${leader.nextMinute}</td><td></td></tr>
          <tr><th>Leading</th><td>${esc(leader.leading ?? '—')}</td><td></td></tr>
        </tbody>
      </table>
    </article>`).join('')}
  </section>`
}

function row(label, exact, pct) {
  return `<tr><th>${label}</th><td>${format(exact)}</td><td>${pct}%</td></tr>`
}

function format(value) {
  return value == null ? '—' : Number(value).toFixed(2)
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]))
}
