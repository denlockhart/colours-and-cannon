import {
  ARMY_BUDGET_HUNDREDTHS, MODEL, YEARS, applyCommand, armiesForYear, armyHundredths,
  createSession, displayCost, displayPercent, emptyArmyDraft, formatPercent,
  leadersFor, project, statusBand, unitsFor, validateArmy,
} from '../engine/index.js'
import { loadSession, saveSession } from './session.js'

const ACTION_LABEL = {
  marchMove: 'March Move', standardMove: 'Standard Move', fastMove: 'Fast Move', rest: 'Rest',
  lightFire: 'Light Fire', volleyFire: 'Volley Fire', charge: 'Charge',
  leaderMove: 'Move 18 inches', rally: 'Rally', strategize: 'Strategize',
  reinforce: 'Reinforce', supply: 'Supply', lead: 'Lead a Unit', leave: 'Leave a Unit',
}

export function createBattleApp({ root, notify, onExit }) {
  let setup = freshSetup()
  let session = null
  let draft = {}
  let error = ''
  let submission = 0

  function freshSetup() {
    return {
      step: 'home',
      year: 1815,
      blueArmyId: 'france',
      redArmyId: 'britain',
      owner: 'blue',
      blue: emptyArmyDraft('blue'),
      red: emptyArmyDraft('red'),
      replace: false,
    }
  }

  function nextId() {
    submission += 1
    return 'ui-' + Date.now() + '-' + submission
  }

  async function startFromSave(saved) {
    session = saved
    setup.step = 'play'
    draft = {}
    error = ''
    render()
  }

  function showHome(hasSave) {
    session = null
    setup = freshSetup()
    setup.step = 'home'
    setup.hasSave = hasSave
    render()
  }

  function render() {
    if (!root) return
    if (setup.step === 'home') root.innerHTML = homeView()
    else if (setup.step === 'year') root.innerHTML = yearView()
    else if (setup.step === 'pass-army') root.innerHTML = passView(setup.owner, 'Build this army in private.')
    else if (setup.step === 'army') root.innerHTML = armyView()
    else if (setup.step === 'review') root.innerHTML = reviewView()
    else if (session) root.innerHTML = playView()
    bind()
  }

  function homeView() {
    return `
      <section class="battle-shell wrap">
        <p class="kicker"><span aria-hidden="true">★</span> Battle companion</p>
        <h1>Start a battle</h1>
        <p class="lede">Two commanders share one phone. The app keeps time, hidden choices and unit condition while you move the miniatures.</p>
        ${setup.hasSave ? `<p class="note">A saved battle is on this device. Starting a new battle replaces it after you confirm.</p>` : ''}
        <div class="stack">
          <button class="primary" data-setup="new">New battle</button>
          ${setup.hasSave ? `<button class="secondary" data-setup="resume">Resume battle</button>` : ''}
          <button class="secondary" data-setup="rules">Read the rules</button>
        </div>
      </section>`
  }

  function yearView() {
    const armies = armiesForYear(setup.year)
    return `
      <section class="battle-shell wrap">
        <p class="kicker">Setup</p>
        <h1>Year and sides</h1>
        <label class="field">Year
          <select data-year>${YEARS.map(year => `<option ${year === setup.year ? 'selected' : ''}>${year}</option>`).join('')}</select>
        </label>
        <div class="pair">
          ${sidePick('blue', setup.blueArmyId, armies)}
          ${sidePick('red', setup.redArmyId, armies)}
        </div>
        ${armies.length < 2 ? '<p class="warn">Choose a year with two available armies.</p>' : ''}
        <div class="stack">
          <button class="primary" data-setup="to-blue" ${armies.length < 2 ? 'disabled' : ''}>Continue</button>
          <button class="secondary" data-setup="home">Back</button>
        </div>
      </section>`
  }

  function sidePick(side, selected, armies) {
    return `<fieldset class="side-pick ${side}"><legend>${side === 'blue' ? 'Blue' : 'Red'}</legend>
      ${armies.map(army => `<label><input type="radio" name="${side}-army" value="${army.id}" ${army.id === selected ? 'checked' : ''}> ${army.name}</label>`).join('')}
    </fieldset>`
  }

  function passView(side, reason) {
    return `
      <section class="battle-shell wrap pass-screen">
        <p class="kicker">Pass the phone</p>
        <h1>Pass to ${side === 'blue' ? 'Blue' : 'Red'}</h1>
        <p>${reason}</p>
        <button class="primary" data-setup="ready-army">I’m ready</button>
      </section>`
  }

  function armyView() {
    const draftArmy = setup[setup.owner]
    const year = setup.year
    const armyId = setup.owner === 'blue' ? setup.blueArmyId : setup.redArmyId
    draftArmy.armyId = armyId
    const leaders = leadersFor(armyId, year)
    const units = unitsFor(armyId, year)
    const hundredths = armyHundredths(draftArmy)
    const check = validateArmy(draftArmy, year)
    return `
      <section class="battle-shell wrap">
        <p class="kicker">${setup.owner === 'blue' ? 'Blue' : 'Red'} · private</p>
        <h1>Build the army</h1>
        <p>Standard battle: 100 points. Choose 2–3 leaders. Skirmishers are independent units, distinct from foot regiments.</p>
        <p class="budget ${hundredths > ARMY_BUDGET_HUNDREDTHS ? 'over' : ''}">Army total ${displayCost(hundredths)} of 100</p>
        <h2>Leaders</h2>
        <div class="choice-grid">
          ${leaders.map(leader => `
            <button class="choice ${draftArmy.leaders.includes(leader.id) ? 'on' : ''}" data-leader="${leader.id}">
              <strong>${leader.name}</strong>
              <span>Leadership ${formatPercent(leader.leadership)} · ${displayCost(leader.costHundredths)} pts</span>
            </button>`).join('')}
        </div>
        <h2>Starting conditions</h2>
        <div class="pair">
          ${conditionPick('energy', ['wellRested', 'marched', 'tired'], draftArmy.conditions.energy)}
          ${conditionPick('casualties', ['minor', 'significant', 'major'], draftArmy.conditions.casualties)}
        </div>
        <h2>Units</h2>
        ${units.map(unit => {
          const count = draftArmy.units[unit.id] || 0
          return `<article class="roster-card">
            <div>
              <strong>${unit.name}</strong>
              <span class="type-pill">${unit.type === 'skirmisher' ? 'Independent skirmishers' : unit.type === 'foot' ? 'Foot regiment' : unit.type}</span>
              <p>Bravery ${formatPercent(unit.bravery)} · Training ${formatPercent(unit.training)} · Ranged ${formatPercent(unit.ranged)} · Melee ${formatPercent(unit.melee)}</p>
              <p>${displayCost(unit.costHundredths)} pts · limit ${unit.limit}</p>
            </div>
            <div class="stepper">
              <button data-unit="${unit.id}" data-delta="-1" ${count <= 0 ? 'disabled' : ''}>−</button>
              <span>${count}</span>
              <button data-unit="${unit.id}" data-delta="1" ${count >= unit.limit ? 'disabled' : ''}>+</button>
            </div>
          </article>`
        }).join('')}
        ${check.errors.length ? `<ul class="warn">${check.errors.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
        <div class="stack">
          <button class="primary" data-setup="confirm-army" ${check.ok ? '' : 'disabled'}>Review army</button>
        </div>
      </section>`
  }

  function conditionPick(name, options, selected) {
    const labels = { wellRested: 'Well rested', marched: 'Marched', tired: 'Tired', minor: 'Minor', significant: 'Significant', major: 'Major' }
    return `<fieldset><legend>${name === 'energy' ? 'Energy' : 'Casualties'}</legend>
      ${options.map(option => `<label><input type="radio" name="${name}" value="${option}" ${option === selected ? 'checked' : ''}> ${labels[option]}</label>`).join('')}
    </fieldset>`
  }

  function reviewView() {
    const draftArmy = setup[setup.owner]
    const check = validateArmy(draftArmy, setup.year)
    return `
      <section class="battle-shell wrap">
        <p class="kicker">${setup.owner === 'blue' ? 'Blue' : 'Red'} · review</p>
        <h1>Confirm the army</h1>
        <p>Total ${displayCost(check.hundredths)} points. Costs are stored to the hundredth and rounded up only for display.</p>
        <ul>${draftArmy.leaders.map(id => `<li>${leadersFor(draftArmy.armyId, setup.year).find(l => l.id === id)?.name}</li>`).join('')}</ul>
        <ul>${Object.entries(draftArmy.units).filter(([, n]) => n).map(([id, n]) => `<li>${n} × ${unitsFor(draftArmy.armyId, setup.year).find(u => u.id === id)?.name}</li>`).join('')}</ul>
        <div class="stack">
          <button class="primary" data-setup="lock-army">Lock army</button>
          <button class="secondary" data-setup="edit-army">Edit</button>
        </div>
      </section>`
  }

  function playView() {
    if (session.prompt?.kind === 'pass') {
      const view = project(session, 'pass')
      return `
        <section class="battle-shell wrap pass-screen">
          <p class="kicker">Pass the phone</p>
          <h1>${view.title}</h1>
          <p>${view.reason}</p>
          <button class="primary" data-play="ready">I’m ready</button>
        </section>`
    }
    const view = project(session, session.viewer === 'pass' ? session.passTo : session.viewer)
    if (session.winner || view.prompt?.kind === 'result') return resultView(view)
    return `
      <section class="battle-shell wrap">
        ${clockBar(view)}
        ${error ? `<p class="warn" role="alert">${error}</p>` : ''}
        ${promptView(view)}
        ${view.own ? ownCards(view.own) : ''}
      </section>`
  }

  function clockBar(view) {
    const rout = view.rout
    return `<header class="clock-bar">
      <div><strong>${view.clock.hours} h ${String(view.clock.minutes).padStart(2, '0')} min</strong><span>Battle time</span></div>
      <div class="rout-bar" aria-label="Routed units">
        <span class="blue">Blue ${rout.blueRouted}/${rout.blueStart}</span>
        <span class="red">Red ${rout.redRouted}/${rout.redStart}</span>
      </div>
      <button class="secondary" data-play="pause">Pause</button>
    </header>`
  }

  function promptView(view) {
    const prompt = view.prompt
    if (!prompt) return '<p>Waiting.</p>'
    if (prompt.kind === 'entrances') {
      return `<h1>Secret entrances</h1>
        <p>Assign A–D to every unit. Roads are preferred. The other commander must not see this plan.</p>
        ${prompt.units.map(unit => `<label class="field">${unit.label}
          <select data-entrance="${unit.id}">
            <option value="">Choose</option>
            ${['A', 'B', 'C', 'D'].map(letter => `<option value="${letter}" ${draft[unit.id] === letter ? 'selected' : ''}>${letter}</option>`).join('')}
          </select></label>`).join('')}
        <button class="primary" data-play="lock-entrances">Lock entrances</button>`
    }
    if (prompt.kind === 'entry') {
      return `<h1>${prompt.title}</h1>
        <p>Enter from <strong>${prompt.entrance}</strong> with a March Move. There is no minimum distance from the enemy.</p>
        ${measureField('distanceInches', prompt.suggested, 'inches')}
        <label class="check"><input type="checkbox" data-fact="blocked"> The entrance is obstructed</label>
        <button class="primary" data-play="enter">Complete entry</button>`
    }
    if (prompt.kind === 'activation') {
      return `<h1>${prompt.title}</h1>
        <p>Resolve routing before any order. Battle time is ${view.minute} minutes.</p>
        <button class="primary" data-play="begin">Begin activation</button>`
    }
    if (prompt.kind === 'order') {
      const actor = prompt.actorView
      return `<h1>${prompt.title}</h1>
        ${actor?.kind !== 'leader' && actor?.morale != null ? unitCard(actor, true) : leaderPanel(actor)}
        <div class="choice-grid">
          ${prompt.actions.map(action => `
            <button class="choice ${action.available ? '' : 'off'}" data-order="${action.id}" ${action.available ? '' : 'disabled'}>
              <strong>${ACTION_LABEL[action.id]}</strong>
              <span>${action.available ? (action.risky ? 'Available, but risky' : 'Available') : action.reason}</span>
            </button>`).join('')}
        </div>`
    }
    if (prompt.kind === 'facts') return factsView(prompt)
    if (prompt.kind === 'dice') {
      return `<h1>Dice</h1>
        <p>Enter a physical 2d6 total or roll on the phone. The third die stays hidden.</p>
        ${measureField('playerTotal', 7, '2d6 total', 2, 12, 1)}
        <div class="stack">
          <button class="primary" data-play="dice-physical">Use this total</button>
          <button class="secondary" data-play="dice-device">Roll on the phone</button>
        </div>`
    }
    if (prompt.kind === 'defend') {
      return `<h1>Defensive fire</h1>
        <p>${prompt.charger} is charging. Distance ${prompt.distance} inches. You may fire or decline.</p>
        <div class="stack">
          <button class="primary" data-defend="lightFire">Light Fire</button>
          <button class="primary" data-defend="volleyFire">Volley Fire</button>
          <button class="secondary" data-defend="decline">Decline</button>
        </div>`
    }
    if (prompt.kind === 'ack') {
      return `<h1>On the table</h1>
        <p>${prompt.publicText || ''}</p>
        <p class="instruction">${prompt.instruction}</p>
        <button class="primary" data-play="ack">Done</button>`
    }
    return `<h1>${prompt.title || 'Battle'}</h1>`
  }

  function factsView(prompt) {
    const action = prompt.action
    if (['marchMove', 'standardMove', 'fastMove'].includes(action)) {
      return `<h1>${ACTION_LABEL[action]}</h1>
        <p>Suggested distance ${prompt.suggested} inches. A longer move may be refused.</p>
        ${measureField('distanceInches', prompt.suggested, 'inches')}
        ${action === 'marchMove' ? '<label class="check"><input type="checkbox" data-fact="pathClear" checked> The whole path is clear of obstruction</label>' : ''}
        <button class="primary" data-play="facts">Resolve move</button>`
    }
    if (action === 'lightFire' || action === 'volleyFire') {
      return `<h1>${ACTION_LABEL[action]}</h1>
        ${targetPick(prompt.enemies, 'targetId')}
        ${measureField('rangeInches', 12, 'inches')}
        ${coverPick()}
        <button class="primary" data-play="facts">Continue to dice</button>`
    }
    if (action === 'charge') {
      return `<h1>Charge</h1>
        ${targetPick(prompt.enemies, 'targetId')}
        ${measureField('distanceInches', prompt.suggested, 'inches')}
        <fieldset><legend>Facing</legend>
          ${['frontal', 'flank', 'rear'].map(face => `<label><input type="radio" name="facing" value="${face}" ${face === 'frontal' ? 'checked' : ''}> ${face}</label>`).join('')}
        </fieldset>
        <button class="primary" data-play="facts">Begin charge</button>`
    }
    if (['rally', 'reinforce', 'supply', 'lead'].includes(action)) {
      return `<h1>${ACTION_LABEL[action]}</h1>
        ${targetPick(prompt.friends, 'targetId')}
        ${action === 'reinforce' ? '<fieldset><legend>Is any enemy closer to this unit’s own board edge than this unit is?</legend><label><input type="radio" name="enemyCloser" value="no" checked> No</label><label><input type="radio" name="enemyCloser" value="yes"> Yes</label></fieldset>' : ''}
        <button class="primary" data-play="facts">Confirm</button>`
    }
    return `<button class="primary" data-play="facts">Continue</button>`
  }

  function targetPick(list, name) {
    return `<fieldset><legend>Target</legend>
      ${(list || []).map((item, i) => `<label><input type="radio" name="${name}" value="${item.id}" ${i === 0 ? 'checked' : ''}> ${item.label}</label>`).join('')}
    </fieldset>`
  }

  function coverPick() {
    return `<fieldset><legend>Cover</legend>
      ${['unknown', 'none', 'light', 'medium', 'heavy'].map(cover => `<label><input type="radio" name="cover" value="${cover}" ${cover === 'unknown' ? 'checked' : ''}> ${cover}</label>`).join('')}
    </fieldset>`
  }

  function measureField(name, suggested, unit, min = 0, max = 48, step = 1) {
    if (draft[name] == null) draft[name] = suggested
    return `<div class="measure">
      <span>${draft[name]} ${unit}</span>
      <div class="stepper">
        <button data-adjust="${name}" data-delta="-5" data-min="${min}" data-max="${max}">−5</button>
        <button data-adjust="${name}" data-delta="-1" data-min="${min}" data-max="${max}">−1</button>
        <button data-adjust="${name}" data-delta="1" data-min="${min}" data-max="${max}">+1</button>
        <button data-adjust="${name}" data-delta="5" data-min="${min}" data-max="${max}">+5</button>
      </div>
    </div>`
  }

  function ownCards(army) {
    return `<section class="unit-list" aria-label="Your units">
      <h2>Your force</h2>
      ${army.units.filter(unit => unit.status !== 'routed').map(unit => unitCard(unit)).join('')}
      ${army.leaders.map(leader => `<article class="leader-card"><strong>${leader.label}</strong><span>${leader.health}</span></article>`).join('')}
    </section>`
  }

  function unitCard(unit, detail = false) {
    return `<article class="unit-card" data-unit-card="${unit.id}">
      <header>
        <strong>${unit.label}</strong>
        <span class="type-pill">${unit.type === 'skirmisher' ? 'Skirmishers' : unit.type === 'foot' ? 'Foot regiment' : unit.type}</span>
      </header>
      <div class="circles">
        ${circle('Morale', unit.morale, false)}
        ${circle('Energy', unit.energy, false)}
        ${circle('Casualties', unit.casualties, true)}
      </div>
      ${detail ? `<p>Bravery ${formatPercent(unit.bravery)} · Training ${formatPercent(unit.training)} · Intensity ${formatPercent(unit.intensity)}</p>
        <p>Ranged ${formatPercent(unit.ranged)} · Melee ${formatPercent(unit.melee)} · Cover ${unit.cover}</p>` : ''}
    </article>`
  }

  function circle(label, value, invert) {
    const band = statusBand(value, { invert })
    const pct = displayPercent(value)
    return `<div class="stat">
      <span class="stat-circle ${band}" aria-label="${label} ${pct} percent">${pct}%</span>
      <span>${label}</span>
    </div>`
  }

  function leaderPanel(leader) {
    if (!leader) return ''
    return `<article class="leader-card"><strong>${leader.label}</strong>
      <p>Leadership ${formatPercent(leader.leadership)} · Strategy ${formatPercent(leader.strategy)} · Courage ${formatPercent(leader.courage)}</p>
    </article>`
  }

  function resultView(view) {
    const winner = view.winner === 'draw' ? 'The battle is a draw' : `${view.winner === 'blue' ? 'Blue' : 'Red'} wins`
    return `<section class="battle-shell wrap">
      <h1>${winner}</h1>
      <p>${view.endReason}</p>
      <p>Battle time ${view.clock.hours} h ${view.clock.minutes} min.</p>
      <div class="stack">
        <button class="primary" data-play="exit">Return to the rulebook</button>
        <button class="secondary" data-setup="new">New battle</button>
      </div>
    </section>`
  }

  function bind() {
    root.querySelectorAll('[data-setup]').forEach(button => button.addEventListener('click', () => onSetup(button.dataset.setup)))
    root.querySelector('[data-year]')?.addEventListener('change', event => {
      setup.year = Number(event.target.value)
      const armies = armiesForYear(setup.year)
      setup.blueArmyId = armies[0]?.id
      setup.redArmyId = armies[1]?.id || armies[0]?.id
      render()
    })
    root.querySelectorAll('input[name="blue-army"]').forEach(input => input.addEventListener('change', () => { setup.blueArmyId = input.value }))
    root.querySelectorAll('input[name="red-army"]').forEach(input => input.addEventListener('change', () => { setup.redArmyId = input.value }))
    root.querySelectorAll('[data-leader]').forEach(button => button.addEventListener('click', () => toggleLeader(button.dataset.leader)))
    root.querySelectorAll('[data-unit]').forEach(button => button.addEventListener('click', () => changeUnit(button.dataset.unit, Number(button.dataset.delta))))
    root.querySelectorAll('input[name="energy"]').forEach(input => input.addEventListener('change', () => { setup[setup.owner].conditions.energy = input.value; render() }))
    root.querySelectorAll('input[name="casualties"]').forEach(input => input.addEventListener('change', () => { setup[setup.owner].conditions.casualties = input.value; render() }))
    root.querySelectorAll('[data-adjust]').forEach(button => button.addEventListener('click', () => {
      const name = button.dataset.adjust
      const next = Number(draft[name] ?? 0) + Number(button.dataset.delta)
      draft[name] = Math.min(Number(button.dataset.max), Math.max(Number(button.dataset.min), next))
      render()
    }))
    root.querySelectorAll('[data-entrance]').forEach(select => select.addEventListener('change', () => { draft[select.dataset.entrance] = select.value }))
    root.querySelectorAll('[data-order]').forEach(button => button.addEventListener('click', () => play({ action: button.dataset.order })))
    root.querySelectorAll('[data-defend]').forEach(button => button.addEventListener('click', () => play({ action: button.dataset.defend })))
    root.querySelectorAll('[data-play]').forEach(button => button.addEventListener('click', () => onPlay(button.dataset.play)))
  }

  function toggleLeader(id) {
    const leaders = setup[setup.owner].leaders
    if (leaders.includes(id)) setup[setup.owner].leaders = leaders.filter(item => item !== id)
    else if (leaders.length < 3) setup[setup.owner].leaders = [...leaders, id]
    render()
  }

  function changeUnit(id, delta) {
    const units = setup[setup.owner].units
    units[id] = Math.max(0, (units[id] || 0) + delta)
    render()
  }

  async function onSetup(action) {
    error = ''
    if (action === 'rules' || action === 'home' && !session) {
      if (action === 'rules') return onExit()
    }
    if (action === 'home') { setup.step = 'home'; render(); return }
    if (action === 'new') {
      if (setup.hasSave && !setup.replace) {
        setup.replace = true
        notify('Tap New battle again to replace the saved battle.')
        return
      }
      setup = freshSetup()
      setup.step = 'year'
      session = null
      render()
      return
    }
    if (action === 'resume') {
      const saved = await loadSaved()
      if (saved) startFromSave(saved)
      return
    }
    if (action === 'to-blue') {
      setup.blue = emptyArmyDraft('blue')
      setup.red = emptyArmyDraft('red')
      setup.owner = 'blue'
      setup.step = 'pass-army'
      render()
      return
    }
    if (action === 'ready-army') { setup.step = 'army'; render(); return }
    if (action === 'confirm-army') { setup.step = 'review'; render(); return }
    if (action === 'edit-army') { setup.step = 'army'; render(); return }
    if (action === 'lock-army') {
      setup[setup.owner].confirmed = true
      if (setup.owner === 'blue') {
        setup.owner = 'red'
        setup.step = 'pass-army'
        render()
        return
      }
      session = createSession({ year: setup.year, blue: setup.blue, red: setup.red })
      setup.step = 'play'
      draft = {}
      await persist()
      render()
    }
  }

  async function onPlay(action) {
    if (action === 'pause' || action === 'exit') {
      if (action === 'exit') {
        await persist()
        onExit()
        return
      }
      session.prompt = { id: 'pass-pause', kind: 'pass', side: session.passTo || session.viewer, title: `Pass to ${session.viewer === 'red' ? 'Red' : 'Blue'}` }
      session.viewer = 'pass'
      render()
      return
    }
    if (action === 'ready') {
      await play({ action: 'ready' })
      return
    }
    if (action === 'lock-entrances') {
      const entrances = {}
      root.querySelectorAll('[data-entrance]').forEach(select => {
        entrances[select.dataset.entrance] = select.value
      })
      await play({ action: 'lockEntrances', facts: { entrances } })
      return
    }
    if (action === 'enter') {
      await play({
        action: 'marchMove',
        facts: { distanceInches: draft.distanceInches ?? MODEL.suggested.marchMove, blocked: Boolean(root.querySelector('[data-fact="blocked"]')?.checked) },
      })
      return
    }
    if (action === 'begin') { await play({ action: 'begin' }); return }
    if (action === 'ack') { await play({ action: 'ack' }); return }
    if (action === 'dice-physical') { await play({ action: 'roll', facts: { playerTotal: draft.playerTotal ?? 7 } }); return }
    if (action === 'dice-device') { await play({ action: 'roll', facts: {} }); return }
    if (action === 'facts') {
      const facts = {
        distanceInches: draft.distanceInches,
        rangeInches: draft.rangeInches,
        targetId: root.querySelector('input[name="targetId"]:checked')?.value,
        cover: root.querySelector('input[name="cover"]:checked')?.value,
        facing: root.querySelector('input[name="facing"]:checked')?.value,
        pathClear: root.querySelector('[data-fact="pathClear"]')?.checked !== false,
        enemyCloser: root.querySelector('input[name="enemyCloser"]:checked')?.value === 'yes',
      }
      await play({ action: session.prompt.action, facts })
    }
  }

  async function play(partial) {
    error = ''
    const command = {
      submissionId: nextId(),
      expectedRevision: session.revision,
      promptId: session.prompt?.id,
      side: session.prompt?.side,
      actor: session.prompt?.actor,
      ...partial,
    }
    const result = applyCommand(session, command)
    if (result.error) {
      error = result.error
      render()
      return
    }
    session = result.session
    draft = {}
    render()
    await persist()
  }

  async function persist() {
    if (!session) return
    try { await saveSessionSafe(session) }
    catch (err) { notify(err.message) }
  }

  return { render, showHome, startFromSave, getSession: () => session }
}

async function saveSessionSafe(session) {
  await saveSession(session)
}

async function loadSaved() {
  return loadSession()
}
