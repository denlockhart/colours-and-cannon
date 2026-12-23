import { createBattleApp } from '../battle/ui.js'
import { mountDevPanel } from './panel.js'
import '../style.css'

const main = document.querySelector('main')
const message = document.querySelector('#message')
const panel = mountDevPanel(document.getElementById('dev-root'))

function notify(text) {
  message.textContent = text
  setTimeout(() => { message.textContent = '' }, 2600)
}

main.innerHTML = '<div id="battle-root"></div>'
const battleApp = createBattleApp({
  root: document.getElementById('battle-root'),
  notify,
  onExit: () => { location.href = '/' },
  onDevInspect: session => panel.update(session),
})
battleApp.showHome()
