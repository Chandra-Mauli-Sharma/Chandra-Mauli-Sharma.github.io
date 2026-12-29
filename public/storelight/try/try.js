// Ticks off what was done in the app, which tells this page about it.
const frame = document.querySelector('iframe')
const tasks = [...document.querySelectorAll('.tasks li')]
const left = document.querySelector('.left')
const finish = document.querySelector('.finish')
let mistake = false

const done = (name) => {
  const task = tasks.find((t) => t.dataset.task === name)
  if (!task || task.classList.contains('done')) return
  task.classList.add('done')
  task.querySelector('summary').append(Object.assign(document.createElement('span'), { className: 'said', textContent: ', done' }))
  task.querySelector('details').open = false
  const next = tasks.find((t) => !t.classList.contains('done'))
  if (next) next.querySelector('details').open = true
  const n = tasks.filter((t) => !t.classList.contains('done')).length
  left.textContent = n ? `${tasks.length - n} of ${tasks.length} done.` : 'All done.'
  finish.hidden = n > 0
}
addEventListener('message', ({ data, origin, source }) => {
  if (origin !== location.origin || source !== frame.contentWindow || !data?.storelight) return
  const did = data.storelight
  if (did === 'browse' && data.table === 'customers') done('open')
  if (did === 'browse' && data.filtered) done('filter')
  if (did === 'applyChanges') done('edit')
  if (did === 'run' && !data.failed) done(mistake && /customers/i.test(data.sql) ? 'mistake' : 'run')
  if (did === 'copy' || did === 'copySelection') done('copy')
  if (did === 'answer') done('ai')
})
const ask = (message) => frame.contentWindow.postMessage(message, location.origin)
document.querySelector('[data-ask="mistake"]').addEventListener('click', () => { mistake = true; ask({ ask: 'query', title: 'A small mistake', sql: 'SELECT nam, city\nFROM customers\nORDER BY city\nLIMIT 20;' }) })
document.querySelector('[data-ask="ai"]').addEventListener('click', () => ask({ ask: 'ai' }))
document.querySelector('.again').addEventListener('click', () => location.reload())
document.querySelector('.full').addEventListener('click', () => frame.requestFullscreen?.())

// The app is about a megabyte, and needs the width of a computer.
const wide = matchMedia('(min-width: 821px)')
const load = () => { if (wide.matches && !frame.src) frame.src = 'app/' }
wide.addEventListener('change', load)
load()
const link = document.querySelector('.small button')
link.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); link.textContent = 'Copied' } catch { link.textContent = location.href }
})

// The app follows the light of this page.
const lightUp = () => {
  const app = frame.contentDocument?.documentElement
  const now = document.documentElement.dataset.theme
  if (app && app.dataset.theme !== now) app.dataset.theme = now
}
frame.addEventListener('load', () => { lightUp(); new frame.contentWindow.MutationObserver(lightUp).observe(frame.contentDocument.documentElement, { attributeFilter: ['data-theme'] }) })
new MutationObserver(lightUp).observe(document.documentElement, { attributeFilter: ['data-theme'] })
