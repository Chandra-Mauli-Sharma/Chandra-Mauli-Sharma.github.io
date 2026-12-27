// A box above the contents that leaves only the parts of the page with the words in it.
const text = document.querySelector('.text')
const contents = document.querySelector('.contents')
const box = Object.assign(document.createElement('input'), { type: 'search', placeholder: 'Search this page', className: 'search' })
box.setAttribute('aria-label', 'Search this page')
const none = Object.assign(document.createElement('p'), { hidden: true, textContent: 'Nothing on this page has those words.' })
none.setAttribute('role', 'status')
contents.prepend(box)
text.prepend(none)

/** Each heading with what follows it, up to the next heading. */
const parts = []
for (const node of [...text.children].filter((n) => n !== none && !n.classList.contains('next'))) {
  if (/^H[23]$/.test(node.tagName) || !parts.length) parts.push({ head: node, pieces: [] })
  if (node !== parts.at(-1).head) parts.at(-1).pieces.push(...(node.matches('ul,ol') ? node.children : node.matches('.wide') ? node.querySelectorAll('tbody tr') : [node]))
}
const link = (head) => head.id && contents.querySelector(`a[href="#${CSS.escape(head.id)}"]`)
box.addEventListener('input', () => {
  const words = box.value.toLowerCase().split(/\s+/).filter(Boolean)
  const has = (node) => { const all = node.textContent.toLowerCase(); return words.every((w) => all.includes(w)) }
  let any = false
  let above = null
  for (const { head, pieces } of parts) {
    const whole = has(head)
    let shown = whole
    for (const piece of pieces) { const keep = whole || has(piece); piece.hidden = !keep; shown ||= keep }
    // A heading above one that is shown stays, so that you know where you are.
    if (head.tagName === 'H2') above = head
    head.hidden = !shown
    if (shown && above) above.hidden = false
    any ||= shown
  }
  for (const { head } of parts) { const a = link(head); if (a) a.hidden = head.hidden }
  none.hidden = any
})
