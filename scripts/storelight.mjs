// Writes the pages beside the Storelight page: the guide, and one for MCP and for the databases.
// node scripts/storelight.mjs <folder of the storelight repository>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { marked } from 'marked'

const base = 'https://chandra-mauli-sharma.github.io/storelight/'
const guide = readFileSync(join(process.argv[2], 'docs/GUIDE.md'), 'utf8')
const attribute = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replaceAll(' ', '-')
const html = (markdown) => marked.parse(markdown)
  .replace(/<h([23])>(.*?)<\/h\1>/g, (_, n, text) => `<h${n} id="${slug(text.replace(/<[^>]+>/g, ''))}">${text}</h${n}>`)
  .replaceAll('<table>', '<div class="wide"><table>').replaceAll('</table>', '</table></div>')
/** One part of the guide, without its heading. */
const part = (name) => { const found = guide.split(/^## /m).find((p) => p.startsWith(`${name}\n`)); if (!found) throw new Error(name); return found.slice(name.length + 1).trim() }

const pages = {
  guide: {
    title: 'Storelight guide: features, Ask AI, MCP, shortcuts and limits',
    heading: 'The Storelight guide',
    about: 'Everything the Storelight database client does, how it protects your data, how to set up Ask AI and MCP, its shortcuts and its limits.',
    body: guide.replace(/^# .*\n/, '').trim().replace(/^(?!##)[\s\S]*?(?=^## )/m, ''),
  },
  mcp: {
    title: 'MCP server for MySQL, PostgreSQL, SQL Server, MongoDB and Redis | Storelight',
    heading: 'Connect Claude, Cursor and VS Code to your database',
    about: 'Storelight is a desktop database client with an MCP server inside. AI tools can read MySQL, PostgreSQL, SQL Server, Oracle, SQLite, DuckDB, MariaDB, ClickHouse, MongoDB, Cassandra, DynamoDB, Elasticsearch and Redis, and change data only after you approve it.',
    body: `## Set it up

1. Install Storelight with \`npx storelight@latest\`. It needs Node.js 20.6 or later, and runs on macOS, Windows and Linux.
2. Add your database as a connection, and check that you can open it.
3. Open the MCP page with the plug button at the top of the sidebar, and turn MCP on.
4. Choose what each connection allows: nothing, reading only, or changes that you approve.
5. Press *Add* beside Claude Desktop, Cursor or VS Code, and restart that app.

Then ask it something, such as *which customers have not ordered since June?*

![The MCP page of Storelight, with a shared connection and buttons that add it to AI tools](../img/mcp.webp)

## Why use a database client for this

One MCP server covers all your connections, whatever kind of database they are. The passwords stay encrypted in the app instead of in a settings file of the AI tool, and you see each change before it happens.

- **You see the change first.** A statement that writes opens a question in the app, with the exact SQL, how many rows it reaches and the first of them.
- **You can take it back.** Rows that an AI tool changed or deleted in a SQL database can be put back, up to 200 at a time.
- **You decide what it sees.** Hide columns such as \`email\` or whole tables, cap the rows and the time of a query, and turn off tools you do not want.

## The tools and their limits

${part('MCP for AI tools')}`,
  },
  databases: {
    title: 'One client for MongoDB, Redis and SQL databases | Storelight',
    heading: 'MongoDB, Redis and SQL databases in one app',
    about: 'What the Storelight database client can do with MySQL, MariaDB, PostgreSQL, SQL Server, Oracle, SQLite, DuckDB, ClickHouse, MongoDB, Cassandra, DynamoDB, Elasticsearch and Redis, side by side, and what it cannot do yet.',
    body: `Many projects keep their orders in MySQL or PostgreSQL, their documents in MongoDB and their sessions in Redis. Storelight opens all of them in one window, with the same way to browse, filter and edit, so there is one app to learn and one place for your connections.

## What works where

| | MySQL, MariaDB, PostgreSQL, SQL Server | Oracle | SQLite, DuckDB | ClickHouse | Cassandra, DynamoDB | MongoDB | Elasticsearch, OpenSearch | Redis, Valkey |
|---|---|---|---|---|---|---|---|---|
| Browse and filter | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Edit rows or documents | Yes | Yes | Yes | With a query | Yes | Yes | Yes | Yes |
| Query language | SQL | SQL, PL/SQL | SQL | SQL | CQL, PartiQL | Commands of its shell | Requests and SQL | Commands |
| Charts and dashboards | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Import CSV, Excel and JSON | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Design tables | Yes | Yes | Yes | Columns | With a query | No | With a request | No |
| Diagram | Yes | Yes | Yes | No | No | No | No | No |
| Compare two databases | Yes | Yes | Yes | No | No | No | No | No |
| Back up and restore | Yes | Yes | Yes | No | No | No | No | No |
| Server activity | Yes | Yes | Not needed | Yes | No | Yes | Tasks | Clients |
| Ask AI and MCP | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

## MongoDB

Connect to a server, a replica set or Atlas with a \`mongodb://\` or \`mongodb+srv://\` address. Documents show as rows, with a column for every field. Edit values and lists in place, and review the commands before they are saved. A query tab takes the commands you know from the shell:

\`\`\`js
db.orders.aggregate([{ $group: { _id: "$status", total: { $sum: "$amount" } } }])
\`\`\`

The result can be charted, exported to Excel or pinned to a dashboard next to one from MySQL.

## Redis and Valkey

Keys are grouped by the pattern of their names, such as \`user:*\`. A group of hashes shows as a table with a column for every field. Edit values, fields and times to live, and see the commands before they run.

## Cassandra and ScyllaDB

Page through tables of any size, edit rows, and see the statement before it runs. An edit is saved only if the value is still the one you saw. Lists, sets, maps and your own types are shown and edited as they are written in a query. A query tab takes CQL, batches included, and explains when a query would read the whole table:

\`\`\`sql
SELECT customer, count(*) AS orders, sum(total) AS spent
FROM orders
GROUP BY customer;
\`\`\`

## DynamoDB

Enter a region such as \`ap-south-1\` and sign in with an access key, or with a profile of the AWS command line tool. Items show as rows, with a column for every attribute, and you can edit them like any other table. A query tab takes PartiQL, and every operation of DynamoDB with its JSON:

\`\`\`sql
SELECT * FROM "orders" WHERE "customer" = 'Asha Rao' AND "total" > 100
\`\`\`

AWS charges for what is read, so filter by the partition key of the table or of an index where you can. Without one, a query reads the whole table.

## Elasticsearch and OpenSearch

Browse indices, aliases and data streams as tables, filter with words such as \`status:paid AND total:>100\`, and edit documents. A query tab takes requests as the console of Kibana does, and also SQL and ES|QL:

\`\`\`
GET /orders/_search
{ "size": 0, "aggs": { "city": { "terms": { "field": "city" } } } }
\`\`\`

Aggregations come back as rows, so you can chart them, export them or pin them to a dashboard.

## Oracle

Connect to Oracle 12.1 or later without installing its client. Edit rows, design tables, and write PL/SQL blocks, procedures, packages and triggers. What a block prints shows below it, and a routine that does not compile says on which line and why. Manage users and their rights, compare two schemas, and save a schema as one SQL file that can be restored under another name.

## DuckDB and data files

Open a \`.duckdb\` file, or open CSV, Excel and JSON files straight as tables. A query can read Parquet files too, with \`SELECT * FROM 'sales/*.parquet'\`.

## SQL databases

The editor suggests your own tables and columns, and writes joins from your foreign keys. Compare staging with production, copy tables from one kind of database to another, read query plans as a tree, and find missing indexes with a check-up.

## What it cannot do yet

${part('Limits')}

The [guide](../guide/) has the details of every feature.`,
  },
}
const names = { guide: 'Guide', databases: 'Databases', mcp: 'MCP' }
for (const [path, page] of Object.entries(pages)) {
  const url = `${base}${path}/`
  const data = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Storelight', item: base }, { '@type': 'ListItem', position: 2, name: names[path], item: url }] }
  mkdirSync(`public/storelight/${path}`, { recursive: true })
  writeFileSync(`public/storelight/${path}/index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attribute(page.title)}</title>
<meta name="description" content="${attribute(page.about)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/svg+xml" href="../icon.svg">
<meta property="og:title" content="${attribute(page.heading)}">
<meta property="og:description" content="${attribute(page.about)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(data)}</script>
<link rel="stylesheet" href="../page.css">
</head>
<body>
<header>
<nav><a class="name" href="../"><img src="../icon.svg" alt="" width="40" height="40">Storelight</a>${Object.entries(names).map(([p, name]) => `<a href="../${p}/"${p === path ? ' aria-current="page"' : ''}>${name}</a>`).join('')}<a href="../#install">Install</a></nav>
<div><h1>${page.heading}</h1><p>${page.about}</p></div>
</header>
<main>
${html(page.body).replaceAll('<img src="../img/mcp.webp"', '<img class="shot" loading="lazy" width="1920" height="1176" src="../img/mcp.webp"').trim()}
<h2>Install Storelight</h2>
<pre><code>npx storelight@latest</code></pre>
<p>Needs Node.js 20.6 or later. Run it again to update.</p>
</main>
<footer><div><a href="../">Storelight</a><a href="https://github.com/Chandra-Mauli-Sharma/storelight">GitHub</a><a href="https://www.npmjs.com/package/storelight">npm</a><a href="/">Chandra Mauli Sharma</a></div></footer>
</body>
</html>
`)
}
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['https://chandra-mauli-sharma.github.io/', base, ...Object.keys(pages).map((p) => `${base}${p}/`)].map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`)
