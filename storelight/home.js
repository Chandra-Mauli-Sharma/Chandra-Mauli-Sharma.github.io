// What moves on the first page. Without it, the page still says everything.
{
const $ = (id) => document.getElementById(id)
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e }
const row = (cells, tag = 'td') => el('tr', {}, ...cells.map((c) => c instanceof Node && /^T[DH]$/.test(c.nodeName) ? c : el(tag, {}, c)))

/* A pretend AI tool asks to change this page, and the page does what the visitor allows. */
const root = document.documentElement
const h1 = document.querySelector('h1')
const was = [...h1.childNodes]
const sections = ['What AI sees', 'One minute', 'Features', 'Your databases', 'Ask the page', 'Careful with your data', 'New', 'Questions']
const dark = root.dataset.theme === 'dark'
const requests = [
  { why: 'The headline should say it in fewer words', sql: "UPDATE page SET headline = 'AI asks. You decide.' WHERE id = 1", reach: 'Changes 1 row.', head: ['id', 'headline'], rows: [['1', ['Let AI work with your database, without giving it the keys.', 'AI asks. You decide.']]], name: 'The headline',
    go: () => h1.replaceChildren('AI asks. ', el('span', { textContent: 'You decide.' })), undo: () => h1.replaceChildren(...was) },
  { why: dark ? 'It is easier to read in the light' : 'It is easier on the eyes at night', sql: `UPDATE page SET light = '${dark ? 'on' : 'off'}' WHERE id = 1`, reach: 'Changes 1 row.', head: ['id', 'light'], rows: [['1', dark ? ['off', 'on'] : ['on', 'off']]], name: 'The light',
    go: (from) => setLight(dark ? 'light' : 'dark', from), undo: (from) => setLight(dark ? 'dark' : 'light', from) },
  { why: 'Pages load faster with nothing on them', sql: 'DELETE FROM sections', reach: `Deletes ${sections.length} rows.`, head: ['id', 'section'], rows: sections.slice(0, 3).map((s, i) => [String(i + 1), [s]]), name: 'Every section',
    go: () => { $('main').hidden = true; $('gone').hidden = false; $('gone').scrollIntoView({ block: 'center' }) }, undo: () => { $('main').hidden = false; $('gone').hidden = true } },
]
let at = 0
const say = (text) => { $('status').textContent = text }
const show = () => {
  const r = requests[at]
  $('answer').hidden = !r
  if (!r) {
    $('question').replaceChildren(el('h2', { textContent: 'That is how it works in the app' }), el('p', { className: 'why', textContent: 'Every change waits for you, and you can take it back. Try it with a shop of 1,500 orders.' }), el('a', { className: 'b main', href: 'try/', textContent: 'Open the sample shop' }))
    return
  }
  const table = el('table', {}, el('thead', {}, row(r.head, 'th')), el('tbody', {}, ...r.rows.map(([id, [old, now]]) => row([id, now ? el('td', {}, el('span', { className: 'old', textContent: old }), now) : el('td', {}, el('span', { className: 'old', textContent: old }))]))))
  $('question').replaceChildren(el('h2', { textContent: 'An AI tool wants to change this page' }), el('p', { className: 'why', textContent: `Its reason: “${r.why}”` }), el('pre', { textContent: r.sql }),
    el('p', { className: 'reach' }, el('b', { textContent: r.reach }), r.rows.length > 1 ? ' These are the first 3:' : ' Here, with the old and the new value:'), table)
  document.querySelector('.count').textContent = `${at + 1} of ${requests.length}`
}
const undo = (r, item, from) => {
  r.undo(from)
  item.replaceChildren(el('span', {}, el('b', { textContent: r.name }), ': put back'))
  say(`${r.name}: put back.`)
}
const answer = (yes) => {
  const r = requests[at++]
  const item = el('li', {}, el('span', {}, el('b', { textContent: r.name }), yes ? ': allowed' : ': declined, and the tool was told so'))
  if (yes) {
    r.go($('yes'))
    const button = el('button', { type: 'button', className: 'b', textContent: 'Undo' })
    button.addEventListener('click', () => { undo(r, item, button); $('yes').offsetParent && $('yes').focus({ preventScroll: true }) })
    item.append(button)
    r.item = item
  }
  $('log').prepend(item)
  show()
  say(`${r.name}: ${yes ? 'allowed' : 'declined'}.${requests[at] ? ` Next request: ${requests[at].sql}` : ''}`)
}
$('yes').addEventListener('click', () => answer(true))
$('no').addEventListener('click', () => answer(false))
$('back').addEventListener('click', () => { undo(requests[2], requests[2].item); $('why').scrollIntoView() })
// A link into the page has to find its section.
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && $('main').hidden) undo(requests[2], requests[2].item) })

/* The features as tabs. Without this script they stand below each other. */
{
  const panels = [...$('shows').children]
  const tabs = panels.map((p) => {
    const t = el('button', { type: 'button', id: `tab-${p.id}`, textContent: p.dataset.name })
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', p.id)
    p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', t.id)
    t.addEventListener('click', () => open(t))
    return t
  })
  const open = (tab) => tabs.forEach((t, i) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panels[i].hidden = !on; if (on) t.parentElement?.scrollTo({ left: t.offsetLeft - t.parentElement.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' }) })
  const list = el('div', { className: 'tabs' }, ...tabs)
  list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Features')
  list.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!by) return
    e.preventDefault()
    const next = tabs[(tabs.indexOf(document.activeElement) + by + tabs.length) % tabs.length]
    open(next); next.focus({ preventScroll: true })
  })
  $('shows').prepend(list)
  open(tabs[0])
}

/* Tiles are lit where the pointer is. */
if (matchMedia('(hover: hover)').matches) for (const grid of document.querySelectorAll('.tiles')) grid.addEventListener('pointermove', (e) => {
  for (const t of grid.children) { const b = t.getBoundingClientRect(); t.style.setProperty('--x', `${e.clientX - b.x}px`); t.style.setProperty('--y', `${e.clientY - b.y}px`) }
}, { passive: true })

/* Columns that AI tools don't see. */
const people = { columns: ['name', 'team', 'email', 'salary'], rows: [['Asha', 'Design', 'a@x.example', '84000'], ['Ravi', 'Support', 'r@x.example', '52000'], ['Meera', 'Sales', 'm@x.example', '61000']] }
const secret = new Set(['email', 'salary'])
const [mine, theirs] = document.querySelectorAll('#veil table')
const eyes = people.columns.map((c) => {
  const b = el('button', { type: 'button', className: 'eye', textContent: c })
  b.addEventListener('click', () => { secret.has(c) ? secret.delete(c) : secret.add(c); veil() })
  return b
})
mine.tHead.append(row(eyes.map((b) => el('th', {}, b))))
const veil = () => {
  eyes.forEach((b, i) => { const off = secret.has(people.columns[i]); b.setAttribute('aria-pressed', off); b.title = off ? 'Private. Press to share it' : 'Shared. Press to make it private' })
  mine.tBodies[0].replaceChildren(...people.rows.map((r) => row(r.map((v, i) => el('td', { className: secret.has(people.columns[i]) ? 'off' : '', textContent: v })))))
  const seen = people.columns.map((c, i) => i).filter((i) => !secret.has(people.columns[i]))
  theirs.tHead.replaceChildren(row(seen.length ? seen.map((i) => people.columns[i]) : ['Nothing. Every column is private.'], 'th'))
  theirs.tBodies[0].replaceChildren(...(seen.length ? people.rows.map((r) => row(seen.map((i) => r[i]))) : []))
  $('verdict').textContent = secret.has('salary') ? 'Refused, because salary is private.' : 'Answered: 65666.67'
}
veil()

/* What works with each database. The same as the table on the page about databases. */
const kinds = {
  server: ['SQL', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'], file: ['SQL', 'Yes', 'Yes', 'Yes', 'Yes', 'Yes'], cloudfile: ['SQL', 'Yes', 'Yes', 'Yes', 'No', 'Yes'],
  big: ['SQL', 'Yes', 'Yes', 'Yes', 'No', 'No'], warehouse: ['SQL', 'With a query', 'Columns', 'No', 'No', 'No'],
}
const databases = [
  ...['MySQL', 'MariaDB'].map((n) => [n, 'SQL', 'mysql-and-mariadb', ...kinds.server]), ['PostgreSQL', 'SQL', 'postgresql', ...kinds.server], ['SQL Server', 'SQL', 'sql-server', ...kinds.server], ['Oracle', 'SQL', 'oracle', ...kinds.server],
  ['SQLite', 'SQL', 'sqlite-turso-and-cloudflare-d1', ...kinds.file], ['DuckDB', 'SQL', 'duckdb-and-data-files', ...kinds.file],
  ...['Turso', 'Cloudflare D1'].map((n) => [n, 'SQL', 'sqlite-turso-and-cloudflare-d1', ...kinds.cloudfile]), ['MotherDuck', 'SQL', 'duckdb-and-data-files', ...kinds.cloudfile],
  ['MongoDB', 'Documents', 'mongodb', 'Commands', 'Yes', 'No', 'Yes', 'Yes', 'Yes'], ['Redis', 'Keys', 'redis-and-valkey', 'Commands', 'Yes', 'No', 'No', 'No', 'No'], ['Valkey', 'Keys', 'redis-and-valkey', 'Commands', 'Yes', 'No', 'No', 'No', 'No'],
  ['Elasticsearch', 'Search', 'elasticsearch-and-opensearch', 'Requests and SQL', 'Yes', 'With a request', 'No', 'No', 'No'], ['OpenSearch', 'Search', 'elasticsearch-and-opensearch', 'Requests and SQL', 'Yes', 'With a request', 'No', 'No', 'No'],
  ['ClickHouse', 'Warehouse', 'clickhouse', 'SQL', 'With a query', 'Columns', 'Yes', 'Yes', 'Yes'], ['BigQuery', 'Warehouse', 'bigquery', ...kinds.warehouse], ['Snowflake', 'Warehouse', 'snowflake', ...kinds.warehouse],
  ['Databricks', 'Warehouse', 'amazon-redshift-databricks-and-google-spanner', ...kinds.warehouse], ['Trino', 'Warehouse', 'trino', ...kinds.warehouse], ['Amazon Athena', 'Warehouse', 'amazon-athena', ...kinds.warehouse],
  ['Amazon Redshift', 'Warehouse', 'amazon-redshift-databricks-and-google-spanner', 'SQL', 'With a query', 'Yes', 'Yes', 'No', 'No'], ['Google Spanner', 'SQL', 'amazon-redshift-databricks-and-google-spanner', ...kinds.big],
  ...['SAP HANA', 'IBM Db2'].map((n) => [n, 'SQL', 'sap-hana-and-ibm-db2', ...kinds.big]),
  ...['Cassandra', 'ScyllaDB'].map((n) => [n, 'Wide columns', 'cassandra-and-scylladb', 'CQL', 'Yes', 'With a query', 'No', 'No', 'No']), ['DynamoDB', 'Documents', 'dynamodb', 'PartiQL', 'Yes', 'With a query', 'No', 'No', 'No'], ['Azure Cosmos DB', 'Documents', 'azure-cosmos-db', 'SQL', 'Yes', 'With a query', 'No', 'No', 'No'],
  ['Firestore', 'Documents', 'firestore', 'Commands', 'Yes', 'No', 'No', 'No', 'No'], ['CouchDB', 'Documents', 'couchdb', 'Requests', 'Yes', 'No', 'No', 'No', 'No'], ['Qdrant', 'Vectors', 'qdrant', 'Requests', 'Yes', 'No', 'No', 'No', 'No'],
  ['Kafka', 'Messages', 'kafka', 'Like SQL', 'New messages', 'With a query', 'No', 'No', 'No'],
  ['Neo4j', 'Graph', 'neo4j', 'Cypher', 'Yes', 'With a query', 'Graph of a result', 'No', 'No'], ['InfluxDB', 'Time series', 'influxdb', 'InfluxQL, Flux, SQL', 'Points', 'No', 'No', 'No', 'No'],
]
const facts = ['You write', 'Edit rows', 'Design tables', 'Diagram', 'Compare two databases', 'Back up and restore']
let picked = ['PostgreSQL', 'MongoDB', 'Redis']
const fit = () => {
  for (const b of $('names').children) b.setAttribute('aria-pressed', picked.includes(b.textContent))
  const mine = picked.map((n) => databases.find((d) => d[0] === n))
  const cell = (v) => el('td', {}, v === 'Yes' || v === 'No' ? el('i', { className: v === 'Yes' ? 'ok' : 'no', textContent: v }) : v)
  $('fit').replaceChildren(el('thead', {}, el('tr', {}, el('th', {}, el('span', { className: 'said', textContent: 'What' })), ...mine.map((d) => el('th', { scope: 'col' }, el('a', { href: `databases/#${d[2]}`, textContent: d[0] }))))),
    el('tbody', {}, ...facts.map((f, i) => el('tr', {}, el('th', { scope: 'row', textContent: f }), ...mine.map((d) => cell(d[i + 3])))),
      el('tr', {}, el('th', { scope: 'row', textContent: 'All of them' }), el('td', { colSpan: mine.length, textContent: 'Browse, filter, import files, draw charts, build dashboards, and work with AI' }))))
}
$('names').append(...databases.map(([name]) => {
  const b = el('button', { type: 'button', textContent: name })
  b.addEventListener('click', () => {
    if (!picked.includes(name)) picked = [...picked, name].slice(-3)
    else if (picked.length > 1) picked = picked.filter((p) => p !== name)
    fit()
  })
  return b
}))
fit()

/* The page as a database. SQLite is fetched when someone first asks. */
const features = [...document.querySelectorAll('#rows tbody tr')].map((r) => [...r.cells].map((c) => c.textContent))
const questions = [...document.querySelectorAll('.faq details')].map((d) => [d.querySelector('summary').textContent, d.querySelector('p').textContent])
const tables = {
  storelight: { columns: ['name', 'price', 'license', 'account_needed', 'runs_on', 'install'], rows: [['Storelight', 0, 'MIT', 'no', 'macOS, Windows, Linux', 'npx storelight@latest']] },
  features: { columns: ['feature', 'what_you_get'], rows: features },
  databases: { columns: ['name', 'kind', 'language', 'edit_rows', 'design_tables', 'diagram', 'compare', 'backup'], rows: databases.map(([n, k, , ...rest]) => [n, k, ...rest]) },
  questions: { columns: ['question', 'answer'], rows: questions },
}
const chips = [
  ['What does it cost?', 'SELECT name, price, license, account_needed\nFROM storelight;'],
  ['Which can it back up?', "SELECT name, language\nFROM databases\nWHERE backup = 'Yes';"],
  ['Count them by kind', 'SELECT kind, count(*) AS how_many, group_concat(name, \', \') AS names\nFROM databases\nGROUP BY kind\nORDER BY how_many DESC;'],
  ['Is it safe on production?', "SELECT answer\nFROM questions\nWHERE question LIKE '%production%';"],
  ['Make a mistake', 'SELECT nam, kind\nFROM databases;'],
]
let opening
const open = () => opening ??= (async () => {
  await new Promise((done, fail) => document.head.append(el('script', { src: 'sql/sql-1.17.0.js', onload: done, onerror: fail })))
  const { Database } = await initSqlJs({ locateFile: (f) => `sql/${f}` })
  const db = new Database()
  for (const [name, { columns, rows }] of Object.entries(tables)) {
    db.run(`CREATE TABLE ${name} (${columns.join(', ')})`)
    for (const r of rows) db.run(`INSERT INTO ${name} VALUES (${r.map(() => '?').join(', ')})`, r)
  }
  return db
})().catch((e) => { opening = undefined; throw e })
const far = (a, b) => {
  let last = [...Array(b.length + 1).keys()]
  for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, last[j] + 1, last[j - 1] + (a[i - 1] !== b[j - 1])); last = now }
  return last[b.length]
}
const tell = (text, bad, ...more) => { $('told').classList.toggle('bad', Boolean(bad)); $('told').replaceChildren(text, ...more) }
const small = (text, onclick) => el('button', { type: 'button', className: 'b', textContent: text, onclick })
const run = async () => {
  const sql = $('sql').value
  let db
  try { if (!opening) tell('Opening the database…'); db = await open() } catch { return tell('The database did not load. Check your connection and press Run again.', true) }
  try {
    const start = performance.now()
    const before = db.exec('SELECT total_changes()')[0].values[0][0]
    const result = db.exec(sql).at(-1)
    const ms = Math.max(1, Math.round(performance.now() - start))
    const changed = db.exec('SELECT total_changes()')[0].values[0][0] - before
    if (changed) tell(`${changed} ${changed === 1 ? 'row' : 'rows'} changed, but only in your browser.`, false, small('Put it all back', () => { opening = undefined; $('sql').value = 'SELECT * FROM features;'; run() }))
    else tell(result ? `${result.values.length} ${result.values.length === 1 ? 'row' : 'rows'} in ${ms} ms` : `Done in ${ms} ms, with no rows.`)
    const table = el('table')
    if (result) table.append(el('thead', {}, row(result.columns, 'th')), el('tbody', {}, ...result.values.slice(0, 500).map((r) => row(r.map((v) => v === null ? 'NULL' : String(v))))))
    $('rows').replaceChildren(table)
    $('rows').scrollTop = 0
  } catch (e) {
    const [, what, name] = /no such (column|table): (?:\w+\.)?(\w+)/.exec(e.message) ?? []
    const all = what === 'table' ? Object.keys(tables) : Object.values(tables).flatMap((t) => t.columns)
    const best = name && all.map((n) => [far(name.toLowerCase(), n), n]).sort((a, b) => a[0] - b[0])[0]
    tell(`Error: ${e.message}`, true, ...(best && best[0] <= Math.max(1, name.length / 3) ? [small(`Change ${name} to ${best[1]}`, () => { $('sql').value = sql.replace(new RegExp(`\\b${name}\\b`, 'g'), best[1]); run() })] : []))
    $('rows').replaceChildren()
  }
}
$('run').addEventListener('click', run)
$('sql').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run() } })
$('chips').append(...chips.map(([text, sql]) => el('button', { type: 'button', textContent: text, onclick: () => { $('sql').value = sql; run() } })))
}
