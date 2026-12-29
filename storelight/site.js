// On every Storelight page: the light switch, the menu, the search and the copy buttons.
{
const base = new URL('.', document.currentScript.src).href
const root = document.documentElement
const dark = matchMedia('(prefers-color-scheme: dark)')
const kept = () => { try { return localStorage.getItem('storelight-light') } catch { return null } }
/** Changes the light. It spreads from where the visitor pressed. */
window.setLight = (theme, from) => {
  const set = () => { root.dataset.theme = theme }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set()
  const box = from?.getBoundingClientRect()
  const [x, y] = box ? [box.x + box.width / 2, box.y + box.height / 2] : [innerWidth / 2, 0]
  document.startViewTransition(set).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
}
dark.addEventListener('change', () => { if (!kept()) root.dataset.theme = dark.matches ? 'dark' : 'light' })
document.querySelector('.light').addEventListener('click', (e) => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('storelight-light', next) } catch {}
  setLight(next, e.currentTarget)
})

const menu = document.querySelector('.menu')
document.addEventListener('click', (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus() } })

const el = (tag, props = {}, ...children) => { const n = Object.assign(document.createElement(tag), props); n.append(...children); return n }
const copy = async (text, button) => {
  const was = button.dataset.was ??= button.textContent
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied' } catch { button.textContent = 'Select it' }
  setTimeout(() => { button.textContent = was }, 1800)
}
for (const b of document.querySelectorAll('[data-copy]')) b.addEventListener('click', () => copy(b.dataset.copy, b))
for (const pre of document.querySelectorAll('.text pre')) {
  const text = pre.textContent.trim()
  const box = el('div', { className: 'code' })
  pre.replaceWith(box)
  box.append(pre, el('button', { type: 'button', className: 'b', textContent: 'Copy', onclick: (e) => copy(text, e.currentTarget) }))
}

/* The search. Its words are fetched when it first opens. */
let pages
let dialog
const input = el('input', { type: 'search', placeholder: 'Search the guide, features and databases', autocomplete: 'off' })
input.setAttribute('aria-label', 'Search all pages')
const list = el('ul')
const note = el('p', { textContent: 'Try “undo”, “SSH” or “Excel”.' })
note.setAttribute('role', 'status')
const pick = (at) => { const all = [...list.querySelectorAll('a')]; all.forEach((a, i) => a.toggleAttribute('data-on', i === at)); all[at]?.scrollIntoView({ block: 'nearest' }) }
const look = () => {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length || !pages) { list.replaceChildren(); note.hidden = false; note.textContent = 'Try “undo”, “SSH” or “Excel”.'; return }
  const found = pages.map((p) => {
    const head = p.h.toLowerCase(); const all = `${head} ${p.t.toLowerCase()} ${p.p.toLowerCase()}`
    if (!words.every((w) => all.includes(w))) return null
    return { p, score: words.reduce((n, w) => n + (head === w ? 12 : head.startsWith(w) ? 8 : head.includes(w) ? 5 : 1), 0) - (p.p === 'What’s new' ? 3 : 0) }
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 30)
  list.replaceChildren(...found.map(({ p }) => el('li', {}, el('a', { href: base + p.u }, el('small', { textContent: p.p }), el('b', { textContent: p.h }), el('span', { textContent: p.t })))))
  note.hidden = found.length > 0
  if (!found.length) note.textContent = 'Nothing was found. Try fewer or other words.'
  pick(0)
}
const find = async () => {
  if (!dialog) {
    dialog = el('dialog', { className: 'find' }, input, note, list)
    dialog.setAttribute('aria-label', 'Search')
    dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('a')) dialog.close() })
    input.addEventListener('input', look)
    dialog.addEventListener('keydown', (e) => {
      const all = [...list.querySelectorAll('a')]; const at = all.findIndex((a) => a.hasAttribute('data-on'))
      if (e.key === 'ArrowDown') { e.preventDefault(); pick(Math.min(at + 1, all.length - 1)) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); pick(Math.max(at - 1, 0)) }
      else if (e.key === 'Enter' && e.target === input) { e.preventDefault(); all[at]?.click() }
    })
    document.body.append(dialog)
  }
  if (!dialog.open) dialog.showModal()
  input.select()
  if (!pages) { try { pages = await (await fetch(`${base}search.json`)).json(); look() } catch { note.textContent = 'The search did not load. Check your connection.' } }
}
document.querySelector('.finder').addEventListener('click', find)
document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); find() } })

/* On a long page: the part that is being read, and a short list of parts on a phone. */
const contents = document.querySelector('.contents')
if (contents) {
  const links = [...contents.querySelectorAll('a')]
  if (links.length > 6) { const more = el('button', { type: 'button', className: 'b all', textContent: `Show all ${links.length} parts`, onclick: () => { contents.classList.add('open'); more.remove() } }); contents.append(more) } else contents.classList.add('open')
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean)
  let waiting = false
  const mark = () => {
    waiting = false
    const now = heads.findLast((h) => !h.hidden && h.getBoundingClientRect().top < 140) ?? heads[0]
    for (const a of links) { const on = a.hash === `#${now?.id}`; if (on !== a.hasAttribute('aria-current')) { on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on && innerWidth >= 1000) contents.scrollTo({ top: a.offsetTop - contents.clientHeight / 2 }) } }
  }
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(mark) } }, { passive: true })
  mark()
}
}
