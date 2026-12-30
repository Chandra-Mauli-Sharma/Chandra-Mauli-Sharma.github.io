// Writes the pages beside the Storelight page: the guide, and one for MCP and for the databases.
// node scripts/storelight.mjs <folder of the storelight repository> [newest version that is out]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { marked } from 'marked'

const base = 'https://chandra-mauli-sharma.github.io/storelight/'
const guide = readFileSync(join(process.argv[2], 'docs/GUIDE.md'), 'utf8')
const teams = readFileSync(join(process.argv[2], 'docs/TEAMS.md'), 'utf8')
/** One part of the guide for teams, whose links lead into the repository. */
const team = (name) => { const found = teams.split(/^## /m).find((p) => p.startsWith(`${name}\n`)); if (!found) throw new Error(name); return found.slice(name.length + 1).trim().replaceAll('](../', '](https://github.com/Chandra-Mauli-Sharma/storelight/blob/main/').replace(/\]\(images\/team-(\w+)\.png\)/g, '](../img/$1.webp)').replace(/src="images\/team-(\w+)\.png"/g, 'src="../img/$1.webp"') }
const check = readFileSync(join(process.argv[2], 'docs/CHECK.md'), 'utf8').replace(/^# .*\n/, '').trim().replaceAll('](../', '](https://github.com/Chandra-Mauli-Sharma/storelight/blob/main/')
/** The newest version that people can install, when the repository is ahead of it. */
const released = process.argv[3]?.replace(/\.0$/, '')
let ahead = Boolean(released)
const news = readFileSync(join(process.argv[2], 'CHANGELOG.md'), 'utf8').replace(/^## (\S+) \(.*\)$/gm, (line, version) => { ahead &&= version !== released; return ahead ? `## ${version} (on its way)` : line })
const file = 'https://github.com/Chandra-Mauli-Sharma/storelight/releases/latest/download/Storelight-'
const attribute = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().replaceAll(' ', '-')
const html = (markdown) => marked.parse(markdown)
  .replace(/<h([23])>(.*?)<\/h\1>/g, (_, n, text) => `<h${n} id="${slug(text.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, ''))}">${text}</h${n}>`)
  .replaceAll('<table>', '<div class="wide" tabindex="0" role="region" aria-label="Table"><table>').replaceAll('</table>', '</table></div>')
  .replace(/<td>(Yes|No)(?=<\/td>|, )/gi, (_, word) => `<td><i class="${/yes/i.test(word) ? 'ok' : 'no'}">${word}</i>`).replaceAll('</i>, ', '</i> ')
const sizes = { kafka: 1059, person: 1009, form: 819, rehearsal: 1172, team: 734, access: 1214, checks: 1250, review: 1176, veil: 1176, graph: 1250, mcp: 1176, approve: 1066, ask: 1172, pivot: 1253, copy: 1176, cards: 1176, fix: 1176, checkup: 1176, find: 1176, testdata: 1176, summary: 1176, save: 1176 }
/** Pictures load when they come near, and hold their place until then. */
const both = { team: 'team', access: 'access', form: 'form', checks: 'checks', phone: 'phone', chart: 'chart', pivot: 'pivot', copy: 'copy', fix: 'fix', summary: 'summary', find: 'find', save: 'save', review: 'review', veil: 'veil', testdata: 'testdata', checkup: 'checkup', approve: 'approve', rehearsal: 'rehearse', diagram: 'diagram' }
/** Pictures of the app that are not 2320 by 1360. */
const shape = { checks: 'width="2320" height="1600"', phone: 'width="320" height="536"' }
const pictures = (text) => text.replace(/<img src="\.\.\/img\/(\w+)\.webp"(?: width="\d+")? alt="([^"]*)">/g, (all, name, alt) => both[name] ? ['light', 'dark'].map((t) => `<img class="shot ${t[0]}" loading="lazy" ${shape[name] ?? 'width="2320" height="1360"'} src="../img/app/${both[name]}-${t}.webp" alt="${alt}">`).join('') : all).replace(/<img src="\.\.\/img\/(\w+)\.webp"/g, (all, name) => name === 'phone' ? `<img class="shot" loading="lazy" height="536"${all.slice(4)}` : `<img class="shot" loading="lazy" width="${name === 'approve' ? 1800 : 1920}" height="${sizes[name] ?? 1170}"${all.slice(4)}`)
/** Lists with names become tiles or rows, questions can be opened, and long pages get sections. */
const polish = (text, path) => {
  let out = text.replace(/<ul>((?:(?!<ul>|<ol>)[\s\S])*?)<\/ul>/g, (all, inside) => {
    const items = [...inside.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim().replace(/^<p>((?:(?!<p>)[\s\S])*)<\/p>$/, '$1'))
    if (items.length > 1 && items.every((i) => i.startsWith('<em>'))) return `<ul class="asks">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
    const named = items.filter((i) => i.startsWith('<strong>')).length
    if (items.length < 2 || named < items.length * 0.4) return all
    const long = items.join('').replace(/<[^>]+>/g, '').length / items.length > 170 || named < items.length
    return `<ul class="${long ? 'rows' : 'points'}">${items.map((i) => {
      const [, name, end, rest] = /^<strong>([\s\S]*?)([:.]?)<\/strong>\s*([\s\S]*)$/.exec(i) ?? []
      if (!name || !end || !rest) return `<li class="whole">${i}</li>`
      return `<li><strong>${name}</strong><span>${rest.charAt(0).toUpperCase()}${rest.slice(1)}</span></li>`
    }).join('\n')}</ul>`
  })
  out = out.replace(/(?:<p><strong>[^<]*\?<\/strong> [\s\S]*?<\/p>\s*){2,}/g, (all) => `<div class="faq">${all.replace(/<p><strong>([^<]*\?)<\/strong> ([\s\S]*?)<\/p>/g, '<details><summary>$1</summary><p>$2</p></details>')}</div>\n`)
  if (path === 'news') out = out.replace(/(<h2 id="[^"]*">)(.*?) \((.*?)\)<\/h2>/g, '$1$2 <small>$3</small></h2>')
  if (path !== 'features' && path !== 'databases') return out
  const parts = out.split(/(?=<h2 id=)/)
  const before = parts[0].startsWith('<h2') ? '' : parts.shift()
  if (path === 'features') {
    let run = []
    const done = []
    const close = () => { run.forEach((p, i) => done.push(`<section class="part card${run.length % 2 && i === run.length - 1 ? ' full' : ''}">${p}</section>`)); run = [] }
    for (const p of parts) { if (p.includes('<img') || p.includes('<ul')) { close(); done.push(`<section class="part full">${p}</section>`) } else run.push(p) }
    close()
    return `${before}<div class="parts">${done.join('\n')}</div>`
  }
  const from = parts.findIndex((p) => p.includes('id="mysql-and-mariadb"'))
  const to = parts.findIndex((p) => p.includes('id="what-all-sql-databases-share"'))
  return `${before}${parts.slice(0, from).join('')}<div class="cols">${parts.slice(from, to).map((p) => `<section class="card">${p}</section>`).join('\n')}</div>${parts.slice(to).join('')}`
}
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
    lead: 'Storelight has an MCP server inside. AI tools read the databases you share, and change data only after you approve it.',
    about: 'Storelight is a desktop database client with an MCP server inside. AI tools can read MySQL, PostgreSQL, SQL Server, Oracle, SQLite, DuckDB, MotherDuck, MariaDB, ClickHouse, BigQuery, Snowflake, Trino, Amazon Athena, Amazon Redshift, Databricks, Google Spanner, SAP HANA, IBM Db2, InfluxDB, Kafka, MongoDB, CouchDB, Qdrant, Neo4j, Cassandra, DynamoDB, Azure Cosmos DB, Firestore, Elasticsearch and Redis, and change data only after you approve it.',
    body: `## Set it up

1. Install Storelight with \`npx storelight@latest\`. It needs Node.js 20.6 or later, and runs on macOS, Windows and Linux.
2. Add your database as a connection, and check that you can open it.
3. Open the MCP page with the plug button at the top of the sidebar, and turn MCP on.
4. Choose what each connection allows: nothing, reading only, or changes that you approve.
5. Press *Add* beside Claude Desktop, Cursor or VS Code, and restart that app.

Then ask it something, such as *which customers have not ordered since June?*

![The MCP page of Storelight, with a shared connection and buttons that add it to AI tools](../img/mcp.webp)

## Things to ask

- *Which customers have not ordered since June, and what did they buy last?*
- *Why did sales fall in March? Look at the orders and tell me what changed.*
- *Is an index missing for this query? Show me the plan first.*
- *Set the status of these three orders to shipped.* This one asks you first.
- *Build a dashboard with sales by city, and open it in Storelight.*

## What a change looks like

![An AI tool asks to raise three prices. Storelight shows its reason, the UPDATE statement, and the three rows with the old price crossed out beside the new one](../img/approve.webp)

The AI tool waits until you answer. Press *Allow* and the statement runs. Press *Decline* and the tool is told so. [Try it here](../try/) with a pretend AI tool and a sample shop, without installing anything.

## Why use a database client for this

One MCP server covers all your connections, whatever kind of database they are. The passwords stay encrypted in the app instead of in a settings file of the AI tool, and you see each change before it happens.

- **You see the change first.** A statement that writes opens a question in the app, with the exact SQL, how many rows it reaches and the first of them.
- **You can take it back.** Rows that an AI tool changed or deleted in a SQL database can be put back, up to 1,000 of them.
- **You can see every row first.** Rehearse a change before you answer, and a yes saves exactly what you saw.
- **Each tool gets its own rules.** Say which connections it sees, how many rows it may change at once, and at what hours it works.
- **You can replay a session.** Go through what a tool did step by step, and undo from any step on.
- **You decide what it sees.** Hide columns such as \`email\` or whole tables, cap the rows and the time of a query, and turn off tools you do not want.

## The tools and their limits

${part('MCP for AI tools')}

## Add it by hand

Any app that speaks MCP over standard input can use it. This is what most of them take in their settings:

\`\`\`json
{
  "mcpServers": {
    "storelight": {
      "command": "npx",
      "args": ["storelight@latest", "--mcp"]
    }
  }
}
\`\`\`

Storelight has to be open while the AI tool uses it.

## Questions

**Does the AI see my passwords?** No. It asks Storelight for a query, and Storelight connects.

**Do my rows leave my computer?** The rows that an AI tool reads go to the service behind it, such as Anthropic or OpenAI. Hide columns or tables that should not. Storelight itself sends them nowhere.

**Can it change production?** Only if you let it for that connection, and it asks you each time.

**What does it cost?** Storelight is free. The AI tool has its own price.

## Where it is listed

You can also find it in the [MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=Chandra-Mauli-Sharma/storelight&version=latest), on [Serverdex](https://serverdex.io/server/io-github-chandra-mauli-sharma-storelight) and on [mcprush](https://mcprush.com/chandra-mauli-sharma/storelight-mcp).`,
  },
  databases: {
    title: 'One client for MongoDB, Redis and SQL databases | Storelight',
    heading: 'MongoDB, Redis and SQL databases in one app',
    lead: 'More than 30 databases side by side: what works with each of them, and what is still missing.',
    about: 'What the Storelight database client can do with MySQL, MariaDB, PostgreSQL, SQL Server, Oracle, SQLite, DuckDB, MotherDuck, ClickHouse, BigQuery, Snowflake, Trino, Amazon Athena, Amazon Redshift, Databricks, Google Spanner, SAP HANA, IBM Db2, InfluxDB, Kafka, MongoDB, CouchDB, Qdrant, Neo4j, Cassandra, DynamoDB, Azure Cosmos DB, Firestore, Elasticsearch and Redis, side by side, and what it cannot do yet.',
    body: `Many projects keep their orders in MySQL or PostgreSQL, their documents in MongoDB and their sessions in Redis. Storelight opens all of them in one window, with the same way to browse, filter and edit, so there is one app to learn and one place for your connections.

## What works where

| | MySQL, MariaDB, PostgreSQL, SQL Server, Oracle | SQLite, DuckDB | Redshift, Spanner, SAP HANA, Db2 | ClickHouse | BigQuery, Snowflake, Databricks, Trino, Amazon Athena | InfluxDB | Cassandra, DynamoDB, Cosmos DB | MongoDB | CouchDB, Firestore, Qdrant | Neo4j | Elasticsearch, OpenSearch | Redis, Valkey | Kafka |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Browse and filter | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Edit rows or documents | Yes | Yes | Yes, Redshift with a query | With a query | With a query | Points | Yes | Yes | Yes | Yes | Yes | Yes | New messages |
| Query language | SQL | SQL | SQL | SQL | SQL | InfluxQL, Flux, SQL | CQL, PartiQL, SQL | Commands | Commands, requests | Cypher | Requests and SQL | Commands | Like SQL |
| Charts and dashboards | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Import CSV, Excel and JSON | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Design tables | Yes | Yes | Yes | Columns | Columns | No | With a query | No | No | With a query | With a request | No | With a query |
| Diagram | Yes | Yes | Yes | Yes | No | No | No | Yes | No | Graph of a result | No | No | No |
| Compare two databases | Yes | Yes | No | Yes | No | No | No | Yes | No | No | No | No | No |
| Back up and restore | Yes | Yes | No | Yes | No | No | No | Yes | No | No | No | No | No |
| Data checks | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| Ask AI and MCP | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

## MySQL and MariaDB

Paste an address such as \`mysql://user@host:3306/shop\`, or fill in the form. Edit rows, design tables, and create views, routines, triggers and events. See who waits for whom on the server, manage users, compare staging with production, and save a database as one SQL file. On Amazon RDS and Aurora you can sign in with AWS instead of a password.

## PostgreSQL

Paste a \`postgres://\` address. Schemas, arrays, JSON, enums and PostGIS places show as they are. *Explain* lays the plan out as a tree and marks the slowest step, the check-up finds missing and unused indexes, and *Live messages* shows what programs send with \`NOTIFY\`. From version 1.84 you can set up publications and subscriptions, and find replication slots that fill the disk. Backups use PostgreSQL's own \`pg_dump\`, which must be installed.

![A query plan with the time, expected rows and actual rows of each step](../img/plan.webp)

## SQL Server

T-SQL scripts with \`GO\` and variables, tables, views, routines and triggers. Sign in with a SQL Server user, a Windows account or Microsoft Entra. For a named instance, write \`host\\INSTANCE\`. The Windows and Entra sign-ins are new and were tested against a server of our own, not yet against a real domain or Azure.

## MongoDB

Connect to a server, a replica set or Atlas with a \`mongodb://\` or \`mongodb+srv://\` address. Documents show as rows, with a column for every field. Edit values and lists in place, and review the commands before they are saved. A query tab takes the commands you know from the shell:

\`\`\`js
db.orders.aggregate([{ $group: { _id: "$status", total: { $sum: "$amount" } } }])
\`\`\`

The result can be charted, exported to Excel or pinned to a dashboard next to one from MySQL. From version 1.84 you can also back up and restore a database, compare two of them or the documents of two collections, fill a collection with test data, and draw which collections point at each other.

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

## Firestore

Collections show as tables, also those below documents. Filter and edit documents, import and export files, and write queries as in the library for Node.js:

\`\`\`js
db.collection('orders').where('total', '>', 100).orderBy('total', 'desc').limit(20).get()
\`\`\`

Google charges for each document that is read. This is new, and was tested against Google's own emulator, not yet against a real project.

## Elasticsearch and OpenSearch

Browse indices, aliases and data streams as tables, filter with words such as \`status:paid AND total:>100\`, and edit documents. A query tab takes requests as the console of Kibana does, and also SQL and ES|QL:

\`\`\`
GET /orders/_search
{ "size": 0, "aggs": { "city": { "terms": { "field": "city" } } } }
\`\`\`

Aggregations come back as rows, so you can chart them, export them or pin them to a dashboard.

## Oracle

Connect to Oracle 12.1 or later without installing its client. Edit rows, design tables, and write PL/SQL blocks, procedures, packages and triggers. What a block prints shows below it, and a routine that does not compile says on which line and why. Manage users and their rights, compare two schemas, and save a schema as one SQL file that can be restored under another name.

## SQLite, Turso and Cloudflare D1

Open a file, or make a new one. Nothing has to be installed. From version 1.77, Storelight also connects to Turso, to other libSQL servers and to Cloudflare D1, with their address and a token. Compare two files and get the SQL that makes them alike. The [page to try Storelight](../try/) runs on SQLite too, in your browser.

## DuckDB and data files

Open a \`.duckdb\` file, or open CSV, Excel and JSON files straight as tables. A query can read Parquet files too, with \`SELECT * FROM 'sales/*.parquet'\`. From version 1.78, Storelight also connects to MotherDuck with a token. That was not yet tested against MotherDuck's own service.

## ClickHouse

Connect over HTTP, on port 8123 or 8443. Browse and filter tables, import files, change columns, read query plans, and stop what the server is running. Rows are changed with a query, because ClickHouse tables have no unique keys. From version 1.84 you can also back up and restore a database, compare two of them, manage users, and fill tables with test data.

## BigQuery

Sign in with a key file, or with the Google sign-in of your computer. Google charges by what a query reads, so each connection has a limit of 10 GB, which you can change. A query that would read more is not run, and *Explain* says what one would read. This is new, and was tested against a server of our own, not yet against Google's.

## Snowflake

Enter your account, and sign in with an access token or a private key. Browse databases and schemas, run scripts, read plans, make tables and import files. Rows are changed with a query. This is new too, and not yet tested against Snowflake's own service. [Tell us](https://github.com/Chandra-Mauli-Sharma/storelight/issues/new/choose) what does not work.

## Trino

Enter a user name, and a password or a token if the server wants one. Every catalog shows as a database, and one query can join tables of several. Read plans, make tables, import files, and see or stop what runs.

## Amazon Athena

From version 1.78. Sign in with your AWS profile or with keys. Browse the tables of your data catalog, write SQL on the files in S3, and see how much each query read, because Amazon charges by that. This was tested against a server of our own, not yet against Amazon's.

## Amazon Redshift, Databricks and Google Spanner

From version 1.80. Redshift has a tile of its own, which also lists materialized views, tables in S3 and shared tables, and says in a plan where rows are sent between the nodes. For Databricks, enter the workspace, a SQL warehouse and an access token: tables of Unity Catalog show without starting the warehouse. Spanner has editing, transactions, the table designer and the diagram. Redshift and Databricks were tested against servers of our own and Spanner against Google's emulator, not yet against the real services.

## SAP HANA and IBM Db2

From version 1.80, without installing their clients. Edit rows in a transaction, write SQLScript or SQL PL procedures, design tables, read plans, import files, and see or stop what runs. Both were tested on real servers, HANA 2 express and Db2 11.5 for Linux. HANA Cloud, and Db2 on z/OS or in the cloud, were not.

## Azure Cosmos DB

From version 1.80, for the NoSQL API. Sign in with a key or with Microsoft Entra. Browse, filter and edit items, run queries over all partitions, and change or delete many items with one statement. This was tested against Microsoft's emulator, not yet against Azure.

## InfluxDB

Versions 1, 2 and 3. Measurements show as tables with the newest points first. Write InfluxQL, Flux on version 2 or SQL on version 3, and draw the result as a chart. Versions 1, 2 and 3 were tested on real servers, InfluxDB Cloud was not.

## CouchDB

Each database shows as a table with its documents as rows. Edit them, send requests such as \`POST /orders/_find\`, read views and make indexes.

## Qdrant

Each collection shows as a table with its points as rows: the id, the fields of the payload and the vectors. Filter and edit them, import files, and send requests such as \`POST /collections/products/points/scroll\`. Press *By meaning* to find points by what they mean. Qdrant cannot tell whether someone else changed the same field meanwhile, so the last change stays. It was tested on real servers, Qdrant Cloud was not.

## Kafka

From version 1.84. Each topic shows as a table with its newest messages first. Search inside the JSON of the messages with a language that looks like SQL, listen as new ones arrive, send one, and see which consumer groups read a topic and how far behind they are. Looking marks nothing as read.

![A query for returned orders over 100 in the topic shop.orders, with time, customer, city and total of each](../img/kafka.webp)

This was tested with Kafka 4.1 on one computer, not yet with Confluent Cloud, Amazon MSK or Redpanda. Values in Avro and Protobuf show as bytes, because there is no schema registry yet.

## Neo4j

Each label and each type of relationship shows as a table that you can edit. Write Cypher with suggestions, see how a query runs, and draw the result as a graph. Double-click a node to bring what it is connected to.

![The result of a Cypher query drawn as a graph of films and actors, with one film picked and its properties beside it](../img/graph.webp)

## What all SQL databases share

The editor suggests your own tables and columns, and writes joins from your foreign keys. Compare staging with production, copy tables from one kind of database to another, read query plans as a tree, and find missing indexes with a check-up.

## What it cannot do yet

${part('Limits')}

The [guide](../guide/) has the details of every feature.`,
  },
  compare: {
    title: 'Storelight compared with TablePlus, DBeaver, DataGrip and Beekeeper Studio',
    heading: 'How Storelight compares',
    lead: 'Beside TablePlus, DBeaver, DataGrip and Beekeeper Studio, and when one of them suits you better.',
    about: 'A free database client beside TablePlus, DBeaver, DataGrip and Beekeeper Studio: prices, licences, databases, MCP, and when another one suits you better.',
    body: `Checked on 26 December 2026, on the pages linked below. Prices leave out tax.

| | Storelight | TablePlus | DBeaver | DataGrip | Beekeeper Studio |
|---|---|---|---|---|---|
| **Price at work** | Free | $99 once for one computer. Free with two tabs and two windows | Community is free. PRO from $113 a year | Needs a subscription | Community is free for small companies. Paid from $108 a year |
| **Open source** | Yes, MIT | No | Community, yes | No | Community, yes |
| **MongoDB without paying** | Yes | Yes, with two tabs | No | Only for non-commercial use | No |
| **Redis without paying** | Yes | Yes, with two tabs | No | Only for non-commercial use | Yes |
| **MCP server for AI tools** | Yes, free | With a licence | With PRO | Yes | Not listed |
| **BigQuery** | Yes, since December 2026 | Yes | Yes | Yes | Yes |

Sources: [TablePlus](https://www.tableplus.com/pricing), [DBeaver editions](https://dbeaver.com/edition/) and [what PRO adds](https://dbeaver.com/switch-to-dbeaver-pro), [DataGrip](https://www.jetbrains.com/datagrip/) and [its free licence](https://blog.jetbrains.com/datagrip/2025/10/01/datagrip-is-now-free-for-non-commercial-use/), [Beekeeper Studio](https://beekeeperstudio.io/pricing). Something out of date? [Say so](https://github.com/Chandra-Mauli-Sharma/storelight/issues/new/choose), and it gets fixed.

## Why Storelight

- **AI asks first.** An AI tool sees only what you share. You approve the exact statement, with each old value beside the new one, and you can take the change back.
- **You can try it now.** [Open it in your browser](../try/) with a sample shop. Nothing to install and no account.
- **One app, and all of it free.** SQL databases, MongoDB, CouchDB, Qdrant, Neo4j, InfluxDB, Redis, Cassandra, DynamoDB, Azure Cosmos DB, Firestore and Elasticsearch, with dashboards, notebooks, schedules and comparing included.
- **Databases together.** Join a MySQL table with a MongoDB collection, or put numbers from both on one dashboard.

![Storelight shows the change that an AI tool wants to make, with the old values beside the new ones](../img/approve.webp)

## When another one suits you better

- **You live in BigQuery or Snowflake.** Storelight opens both, but that is new and not yet tested against the real services. DBeaver and DataGrip have done it for years.
- **You write SQL in an IDE all day.** DataGrip comes from the makers of IntelliJ, and its editor does more for long scripts.
- **You want an app that starts at once and runs on an iPhone.** TablePlus is built for each system, and has an app for iOS.
- **You need years behind it.** Storelight is new and made by one person. The others are older, sign their apps, and have companies that answer support mail.

You can try it without giving anything up: [install it](../download/), and *Bring over connections* adds the ones you have in DBeaver, TablePlus and DataGrip. Passwords stay where they are.`,
  },
  features: {
    title: 'Features of Storelight, a free client for SQL and NoSQL databases',
    heading: 'What you can do with Storelight',
    about: 'A tour of the free Storelight database client: browse and edit data, write queries, draw charts and dashboards, compare databases, copy rows in 19 formats, and look after a server.',
    body: `Everything on this page is in the free app. Most of it also works on the [page where you can try it](../try/).

## Look at your data

Open a table and sort, filter and page through it. Filter from the right-click menu, follow a foreign key to the row it points at, and see a column's empty, different and most common values without a query.

![The customers table, with a summary of the city column beside it: 120 rows, none empty, and how many customers each city has](../img/summary.webp)

- **See rows your way:** as a table, as cards, side by side to compare a few of them, or as JSON, YAML and other text.
- **Read any value:** the value panel shows long texts, JSON and pictures, and says what a time in a number, a UUID or a token means.
- **Keep columns in sight** at the left while the others scroll.

## Find a value anywhere

You have an email address or an order number, and don't know which table it is in. *Find* looks through every column of every table.

![A search for Tanaka in the whole database, with the two columns it is in and how many rows match](../img/find.webp)

## Search by what words mean

Look for *something warm for a winter trip* and find the wool coat. When a table has a column of vectors, press *By meaning* and write what you look for, or right-click a row for those that mean the same. It works in PostgreSQL with pgvector, in DuckDB and in Qdrant, with a model on your own computer or of a service.

## Change rows without surprises

Edit in the table or in a form. Nothing is saved until you have seen the exact SQL. If someone else changed the row in the meantime, nothing is saved and you are told.

![One edited city, and the UPDATE statement that will be saved, which also checks that the old value is still there](../img/save.webp)

- **Take it back:** undo puts rows back after saving, and also after an UPDATE or DELETE that you ran yourself.
- **All or nothing:** changes that you save together are saved together, or not at all, where the database can do that.

- **Find and replace** a text in one column or in the whole table, with every row shown before and after.

## One spelling for the same thing

A column that people fill in by hand soon has Mumbai, "mumbai " and Bombay in it. *Clean up* lists the values that mean the same and what they become. Storelight finds the ones that differ in capitals and spaces by itself, and AI finds typing mistakes, short forms and old names. You choose, and rehearse it before anything changes.

## See who changed a row, and when

Right-click a table and choose *Keep every change*. From then on the database writes down each change itself, also those of your other programs: who, when, and the row before and after. Put an old value or a deleted row back with one press. For PostgreSQL, MySQL, MariaDB, SQL Server and SQLite.

## See a change before you make it

Press *Rehearse* and Storelight runs your UPDATE, DELETE or INSERT, shows every row before and after, and takes it all back. That includes rows in other tables that foreign keys and triggers change along with it. *Save exactly this* makes the change only if it still does the same.

![A rehearsal of a change to orders, with the old and the new status in each row](../img/rehearsal.webp)

## Copy it to where you need it

Copy cells into a spreadsheet and they arrive as a real table. Or choose one of 19 formats and see the result before you copy: CSV, Markdown, JSON, YAML, SQL inserts, updates and deletes, Python, JavaScript, PHP and more.

![The Copy as window with its list of formats, showing 120 customers as a text table](../img/copy.webp)

## Write queries faster

The editor knows your tables, columns and foreign keys. It writes whole joins, offers the values of an enum, and underlines names that do not exist. When a query fails over a typing mistake, one click corrects it and runs it again.

![A query that asks for the column nam. The error says there is no such column, and a button offers to change nam to name](../img/fix.webp)

- **Vim keys,** if your fingers know them.
- **Build by clicking:** choose tables and columns, and watch the SQL being written.
- **From the log of your app:** paste a line that Rails, Django, SQLAlchemy, Hibernate, Prisma, Sequelize or PostgreSQL wrote, and it becomes a query that runs, with its values filled in.
- **Snippets and saved queries:** give a query a short name and type it anywhere.
- **See before it runs:** a risky statement shows how many rows it would change.
- **Ask AI:** have a query written, explained or fixed. [How that works](../ask-ai/).
- **Translate a query** from one kind of database to another, such as MySQL to PostgreSQL. It works without AI, and tells you where the rows could differ.
- **Speed test:** run two queries in turns, on one database or on two, and see which is faster and whether that may be chance.
- **Ask several databases at once:** tick a PostgreSQL shop, a MongoDB collection and an Excel file, and ask one question in plain words. The rows are joined on your computer.

## See mistakes before the server does

Some queries run without an error and still give the wrong answer. Storelight underlines the usual ones while you write, says why, and changes most of them with one click. *Review* also finds large tables without a fitting index.

![A review of a query that says that nothing is ever unequal to NULL, with a button that puts it right](../img/review.webp)

## Know that your data is right

Say what should always be true of a table, such as that every order has a customer. Storelight suggests checks from the rows you have, counts what breaks them, and looks again on a schedule.

![Nine checks of an orders table. Two fail: one order has no customer, and two have no email address](../img/checks.webp)

## Test with real data, without the risk

Copy a small piece of a database, such as the newest 500 orders, into a test database. Their customers, products and items come along, so nothing points nowhere, and names and email addresses can be replaced with made-up ones.

## Know where a number comes from

Right-click a column of a result to follow it through queries and views down to the tables, with every calculation on the way. Right-click a table to see the views, routines, dashboards and schedules that use it, before you change it.

## Find out why it is slow right now

One look at a server names the likely cause: a program that holds a lock while others wait, a query that takes most of the time, a table that is read from start to end, too many connections, or a table that was changed today. Each comes with what to do about it. For MySQL, MariaDB, PostgreSQL, SQL Server and Oracle.

## Know what you keep about people

See which columns hold names, email addresses and the like, and which accounts can read them. When someone asks what you know about them, enter their email address to find it in every table, then save it, empty it or remove it, with a rehearsal first.

## Share your screen without sharing your customers

One switch covers names, email addresses, phone numbers and the like, everywhere in the app. Exports and copied tables can get made-up values in their place.

![The customers table with names and email addresses covered, and cities and dates still shown](../img/veil.webp)

## Turn results into something to show

![A query for sales by month and category, with its result as a line chart](../img/chart.webp)

- **Charts, maps and pivot tables** from any result.
- **Files** as CSV, Excel, JSON or Parquet, by hand, on a schedule or from a terminal.
- **Dashboards** with cards from all your databases, filters, and alerts when a number crosses a limit, also in Slack, Microsoft Teams or an email.
- **Notebooks** that keep text, queries and results on one page.
- **Schedules** that run a query every morning, save its rows as Excel or CSV, and send the file by email.

## Find out why a number changed

Sales fell from one month to the next. Press *Why?* and pick the two months. AI writes queries that split the number by region, product and more. Storelight runs them, checks that the parts add up, and names the part that made the change. The rows stay on your computer.

## Design and compare

Create and change tables, draw a whole database with its keys, and compare staging with production to get the SQL that makes them alike.

![A diagram of four tables and the keys that link them](../img/diagram.webp)

- **Draw a database:** draw new tables in the diagram, pull a line from a column to another table for a foreign key, and create it all at once, after seeing the SQL.
- **Tables as code:** copy a table or a whole schema as TypeScript types, a Prisma or Drizzle model, or DBML.
- **Compare rows** of two tables to see which are missing, extra or different.
- **Copy tables** between databases, even from MySQL to SQLite.
- **Move a whole database to another kind**, such as MySQL to PostgreSQL: tables, rows, foreign keys and views, with a list of what changes on the way and a comparison of both sides afterwards.
- **Branches of a database:** make a full copy beside the first one, try your changes there, compare the two, and take over what you want as SQL. For MySQL, MariaDB, PostgreSQL and SQL Server.
- **[Check migration files](../check/)** in a terminal, in pull requests or [while you write in VS Code](https://marketplace.visualstudio.com/items?itemName=cmsdev.storelight), before a change loses data or stops your app.
- **Migration files with a history:** choose a folder of SQL files, and Storelight runs the new ones in order, remembers which ran, and takes a change back. It takes over from Flyway, Prisma, dbmate, goose and golang-migrate.
- **Join different databases:** put a MySQL table and a MongoDB collection into one query.

## Take it with you

Scan a code, and your phone shows your dashboards, runs saved queries that only read, tells you what slows a server down, and lets you allow or refuse what an AI tool wants to change. It works on the same Wi-Fi while Storelight is open on your computer, and is off until you turn it on.

## Make it yours

- **Columns your way:** drag a column to another place, choose which ones to show, and keep some at the left. Each table remembers it.
- **On to the next computer:** one locked file takes your connections, queries, notebooks and dashboards along.
- **Plugins:** a small piece of JavaScript adds a way to copy rows, to look at them, or to change a query. It runs apart from everything else, without the network, your files or your databases.
- **In your language:** the everyday screens are also in Hindi, Spanish, Portuguese, French, German and Chinese. The rest is in English for now.

## Fill a table with test data

Storelight reads the names, types and links of the columns, and suggests believable names, prices and dates. You see examples before anything is added.

![The window that fills the customers table, with a kind of value and two examples for each column](../img/testdata.webp)

## Look after a server

The check-up reads what the server knows about its tables and finds missing keys, missing and duplicate indexes, and columns that run out of numbers. It writes the SQL, and you decide.

![A check-up of the sample shop that found one foreign key without an index, with a button that shows the SQL](../img/checkup.webp)

- **Server activity:** see what runs and who waits for whom, and stop a query.
- **How it did over time:** once a minute Storelight notes how fast a server answers, its queries, connections, locks and size, shows days and weeks of it, and tells you when the server stops answering.
- **Back up and restore** a whole database.
- **Test a backup**: Storelight restores it into a database made for the test, compares it with the database now, and deletes it again.
- **Watch rows change** while a program runs: each row that came, changed or left, with the values before and after.
- **Users and rights:** create users and choose what each may do.
- **What it cost:** the last 30 days of BigQuery and Snowflake by day, person, warehouse and query, at a price you can change. This was tested against servers of our own, not yet against the real services.

Not every database can do all of this. [What works where](../databases/#what-works-where) has the table, and the [guide](../guide/) has the details.`,
  },
  'ask-ai': {
    title: 'Ask AI for SQL: Claude, OpenAI or a local model with Ollama | Storelight',
    heading: 'Ask for a query in plain words',
    about: 'Have SQL written, explained, fixed and made faster in the Storelight database client, with Claude, OpenAI or a model on your own computer. You choose what it may see.',
    body: `![The question which countries visit most, answered with a query that is in the editor with its result below](../img/ask.webp)

## What it is good at

- **Write:** *sales by city for the last three months*, as a query that uses your own tables.
- **Explain:** what a long query from someone else does, step by step.
- **Fix:** press *Fix with AI* below an error.
- **Make faster:** it reads the plan, suggests a better query or an index, and you can measure both.
- **More than queries:** let it write filters, dashboards, notebooks, and descriptions of your tables.
- **Your own words:** say once what “active customer” or “GMV” means in your database, and every answer follows it. AI tools that you let in know it too.

## Which AI

| | What you need | Where your question goes |
|---|---|---|
| **Claude** | A key from Anthropic | To Anthropic |
| **OpenAI** | A key from OpenAI | To OpenAI |
| **Ollama** | Ollama and a model on your computer | It stays on your computer |
| **Another service** | Its address, if it works like OpenAI's | To that service |

Keys are encrypted like your passwords. The service charges you for what you use, and Storelight adds nothing.

## The details

${part('Ask AI')}

Do you already use Claude, Cursor or another AI tool? Then you may not need a key at all: [connect it to Storelight](../mcp/).`,
  },
  teams: {
    title: 'A self-hosted database client for teams, with approval of changes | Storelight',
    heading: 'One place for your team’s databases',
    about: 'Run Storelight on your own server and open it in a browser. Nobody needs a database password, and changes can wait for a yes from a second person.',
    body: `![A change of one customer that waits for an answer, with the old and new city, and buttons to decline or save it](../img/team.webp)

- **No passwords to pass around.** They stay encrypted on the server and are never sent to a browser.
- **You say who may do what.** Read, read and ask for changes, or read and change, for each person and each database. Hide tables and columns from those who should not see them.
- **Sign in with your company's accounts.** Google, Microsoft, Okta or any other service that speaks OpenID Connect.
- **A second person says yes.** They see every row before and after, and a yes saves exactly that.
- **Forms for everyone else.** Write a query once, and people who don't write SQL fill in a form.
- **An address for programs.** A form that reads gives its rows to a script or a spreadsheet as JSON or CSV, with a key and without a database password.
- **AI tools, each in one person's name.** Claude or Cursor can never do more than the person whose key it uses.
- **It fits on a phone.** Answer a change from wherever you are.
- **See what each person can reach.** One page shows their databases, forms, AI keys and sign-ins. End any of it there, or take everything away at once.
- **You can look back.** The record says who ran what, when, why and who allowed it. A change of up to 1,000 rows can be undone from there.

It is free, with the same MIT licence as the app, and there is no limit on people. It runs on your server, and nothing is sent to us.

## Start it

${team('Start it')}

## Share a database

![A window with three people and what each may do with the database Shop, and the column email hidden from one of them](../img/access.webp)

${team('Share a database')}

## Changes that need a second person

${team('Changes that need a second person')}

## Forms for people who don't write SQL

${team('Forms for people who don\'t write SQL')}

## AI tools

${team('AI tools')}

## For programs

${team('For programs')}

## On a phone

${team('On a phone')}

## The record

${team('The record')}

## Who can reach what

${team('Who can reach what')}

## Put it on the internet or a network

${team('Put it on the internet or a network')}

## Sign in with Google, Microsoft or Okta

${team('Sign in with Google, Microsoft or Okta')}

## Settings

${team('Settings')}

## Good to know

${team('Good to know')}`,
  },
  check: {
    title: 'Check database migrations in pull requests, free | Storelight',
    heading: 'A safety check for database changes',
    lead: 'Know which statements lose data, lock a table or stop a running app, before anyone runs them. In a terminal, and in every pull request.',
    about: 'storelight check reads SQL migration files and says which statements lose data, lock a table or stop a running app. It runs in a terminal and as a free GitHub Action, and needs no database.',
    body: check,
  },
  safety: {
    title: 'How Storelight protects your data and your passwords',
    heading: 'Careful with your data',
    about: 'What the Storelight database client does before it changes something, where passwords are kept, what leaves your computer, and what the app does not protect you from.',
    body: `## What leaves your computer

- **To your databases:** the queries you run, straight from your computer. No server of ours is in between, because there is none.
- **To an AI service:** only when you set up Ask AI or share a connection with an AI tool. You choose what it may see.
- **To npm:** a question whether there is a newer version. You can turn it off in Settings.
- **Nothing else.** There is no account, and Storelight does not report how you use it.

## Before something changes

![One edited city, and the UPDATE statement that will be saved](../img/save.webp)

${part('How it protects your data')}

## Where it is kept

${part('Where your data is')}

## What to know before you trust it

- **The app is not signed** by Apple or Microsoft, so your system warns you the first time. [How to check a download](../download/#your-system-asks-before-it-opens-it).
- **It is young, and made by one person.** Try it on a copy or with a read-only connection first.
- **You can read all of it.** The code is [on GitHub](https://github.com/Chandra-Mauli-Sharma/storelight), and every file you download is built there in the open.

Found a hole? [Report it privately](https://github.com/Chandra-Mauli-Sharma/storelight/security/policy).`,
  },
  try: {
    title: 'Try Storelight in your browser: a free SQL client with sample data',
    heading: 'Try Storelight here',
    about: 'This is the real app, with a made-up shop of 120 customers and 1,500 orders. It runs inside this page, so change what you like. Nothing is sent anywhere.',
    raw: () => `<div class="small"><h2>This needs a bigger screen</h2>
<p>Storelight is an app for computers. Open this page on one, and you can try it without installing anything.</p>
<button type="button">Copy the link</button>
<img class="shot" src="../img/table.webp" width="1920" height="1170" alt="Storelight with the orders table of a shop database open"></div>
<div class="tasks"><h2>Things to try</h2><p class="left" role="status">Or look around on your own.</p>
<ol>${[
    ['open', 'Open a table', 'Click <b>customers</b> in the list at the left of the app.'],
    ['filter', 'Find who lives in Pune', 'Press <b>Filter</b> above the rows. Choose <b>city</b>, write Pune and press <b>Apply</b>.'],
    ['edit', 'Change a value', 'Double-click a city and write another. Press <b>Review and save</b> to see the SQL first.'],
    ['copy', 'Copy rows', 'Press <b>Copy</b> below the rows, then <b>More ways to copy</b>. Paste them into a spreadsheet.'],
    ['run', 'Run a query and draw it', 'Go to the tab <b>Sales by category</b>, press <b>Run</b>, then <b>Chart</b> (the small bars) below the result.'],
    ['mistake', 'Make a mistake', 'This query asks for a column that does not exist. Run it, then press the button below the error.', ['mistake', 'Open the query']],
    ['ai', 'Let an AI ask you', 'A pretend AI tool wants to raise prices. Look at the change, then allow or decline it.', ['ai', 'Send the request']],
  ].map(([id, name, how, button], i) => `<li data-task="${id}"><details name="task"${i ? '' : ' open'}><summary>${name}</summary><p>${how}</p>${button ? `<button type="button" data-ask="${button[0]}">${button[1]}</button>` : ''}</details></li>`).join('')}</ol>
<div class="finish" hidden><strong>That was the tour.</strong><p>Now try it with a database of your own.</p><a href="../download/">Get Storelight</a></div></div>
<div><div class="app"><iframe title="Storelight with a sample shop" allow="clipboard-read; clipboard-write; fullscreen"></iframe></div>
<div class="bar2"><p>Other databases, files and AI need <a href="../download/">the app</a>, which is free.</p><button type="button" class="again">Start again</button><button type="button" class="full">Full screen</button></div></div>
<script src="try.js"></script>`,
  },
  news: {
    title: 'What is new in Storelight',
    heading: 'What is new in Storelight',
    about: 'Every version of the Storelight database client and what it added, newest first.',
    body: news.slice(news.indexOf('## ')),
  },
  download: {
    title: 'Download Storelight for macOS, Windows and Linux',
    heading: 'Download Storelight',
    about: 'The free database client for macOS, Windows and Linux. Install it with one command, or download a file that needs nothing else.',
    body: `<div class="yours" hidden><p>For your computer</p><a class="button" href="#without-nodejs"></a><p class="which"></p></div>

## With Node.js

\`\`\`sh
npx storelight@latest
\`\`\`

This is the easiest way when you have [Node.js](https://nodejs.org) 20.6 or later. npm may ask *Ok to proceed?* first: press Enter. It then downloads 90 to 160 MB, and installs and opens the app without an administrator and without a warning. Run it again to update.

## Without Node.js

<div class="systems">
<div><h3>Mac</h3><p>A .dmg file. Every Mac from 2021 on has Apple silicon.</p><p class="files"><a class="b" href="${file}mac-arm64.dmg">Apple silicon (M1 and later)</a><a class="b" href="${file}mac-x64.dmg">Intel</a></p></div>
<div><h3>Windows</h3><p>An installer, for you alone and without an administrator.</p><p class="files"><a class="b" href="${file}win-x64.exe">Windows</a><a class="b" href="${file}win-arm64.exe">Windows on ARM</a></p></div>
<div><h3>Linux</h3><p>A .deb for Debian and Ubuntu, and an AppImage for the others.</p><p class="files"><a class="b" href="${file}linux-amd64.deb">.deb</a><a class="b" href="${file}linux-arm64.deb">.deb for ARM</a><a class="b" href="${file}linux-x86_64.AppImage">AppImage</a><a class="b" href="${file}linux-arm64.AppImage">AppImage for ARM</a></p></div>
</div>

To update, download the new file and install it over the old one. Your connections and queries stay.

## Your system asks before it opens it

Apple and Microsoft charge for a certificate that says who made an app, and Storelight has none yet. To be sure that a file is the right one, compare it with [SHA256SUMS.txt](https://github.com/Chandra-Mauli-Sharma/storelight/releases/latest/download/SHA256SUMS.txt). Every file is built [in the open](https://github.com/Chandra-Mauli-Sharma/storelight/actions/workflows/release.yml), from the code that you can read.

- **macOS:** drag Storelight to Applications and open it once. In the warning, choose *Done*, not *Move to Bin*. Then go to System Settings, Privacy & Security, scroll down, and press *Open Anyway*.
- **Windows:** when SmartScreen appears, choose *More info*, then *Run anyway*. It installs for you alone, without an administrator.
- **Debian and Ubuntu:** \`sudo apt install ./Storelight-linux-amd64.deb\`
- **Other Linux:** \`chmod +x\` the AppImage and open it.

## First steps

1. Choose *Try sample data* to look around in a small shop, or paste the address of your database. You can also [try that shop in your browser](../try/) first.
2. *Bring over connections* adds the ones you have in DBeaver, TablePlus, DataGrip, MySQL Workbench or pgAdmin.
3. The [guide](../guide/) has everything else.

## Remove it

Delete the app, or on Windows use Settings, Apps. Your connections and queries are in [a folder of their own](../guide/#where-your-data-is), which you can delete too.`,
  },
}
/** The parts of a long page, as links. */
const contents = (body) => `<nav class="contents" aria-label="On this page">${body.split('```').filter((_, i) => i % 2 === 0).join('').split('\n').filter((l) => /^##+ /.test(l)).map((l) => { const name = l.replace(/^#+ /, ''); return `<a${l.startsWith('### ') ? ' class="sub"' : ''} href="#${slug(name)}">${name.replace(/ \(.*\)$/, '')}</a>` }).join('')}</nav>\n`
const scripts = { guide: 'search', news: 'search', download: 'yours' }
const repository = 'https://github.com/Chandra-Mauli-Sharma/storelight'
/** The foot of every page. `to` leads from the page to the first one. */
const foot = (to) => {
  const columns = {
    Storelight: [['Try it in your browser', `${to}try/`], ['Download', `${to}download/`], ['Features', `${to}features/`], ['Databases', `${to}databases/`], ['MCP server', `${to}mcp/`], ['For teams', `${to}teams/`], ['Check pull requests', `${to}check/`], ['Compare', `${to}compare/`]],
    Help: [['Guide', `${to}guide/`], ['What’s new', `${to}news/`], ['Ask AI', `${to}ask-ai/`], ['Shortcuts', `${to}guide/#shortcuts`], ['Limits', `${to}guide/#limits`], ['Report a problem', `${repository}/issues/new/choose`]],
    'Your data': [['How it is protected', `${to}safety/`], ['Where it is kept', `${to}safety/#where-it-is-kept`], ['Report a safety problem', `${repository}/security/policy`]],
    'Open source': [['GitHub', repository], ['npm', 'https://www.npmjs.com/package/storelight'], ['Releases', `${repository}/releases`], ['Contribute', `${repository}/blob/main/CONTRIBUTING.md`], ['MIT License', `${repository}/blob/main/LICENSE`]],
  }
  return `<footer class="foot"><div>
<div class="foot-top">
<div class="foot-about"><a class="foot-name" href="${to}"><img src="${to}icon.svg" alt="" width="34" height="34">Storelight</a>
<p>One free app for all your databases, on macOS, Windows and Linux.</p>
<a href="https://serverdex.io/server/io-github-chandra-mauli-sharma-storelight?utm_source=badge"><img src="https://serverdex.io/brand/badge.svg" alt="Storelight, listed on Serverdex" width="123" height="40" loading="lazy"></a></div>
${Object.entries(columns).map(([name, links]) => `<div><h2>${name}</h2><ul>${links.map(([text, url]) => `<li><a href="${url}">${text}</a></li>`).join('')}</ul></div>`).join('\n')}
</div>
<div class="foot-end"><span>© 2026 <a href="/">Chandra Mauli Sharma</a></span><a href="/EdgeLM/">Also by me: EdgeLM</a><span>Database names belong to their owners. Storelight is independent of them.</span></div>
</div></footer>`
}
const names = { features: 'Features', databases: 'Databases', mcp: 'MCP', 'ask-ai': 'Ask AI', safety: 'Safety', check: 'Check', teams: 'Teams', compare: 'Compare', guide: 'Guide', news: 'What’s new', download: 'Download', try: 'Try it' }
/** The bar at the top of every page. `to` leads from the page to the first one. */
const icon = (name, paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`
const bar = (to, here) => {
  const link = (p, extra = '') => `<a href="${to}${p}/"${extra}${p === here ? ' aria-current="page"' : ''}>${names[p]}</a>`
  return `<div class="bar"><nav aria-label="Main"><a class="name" href="${to || './'}"><img src="${to}icon.svg" alt="" width="34" height="34">Storelight</a>
<div class="links">${['features', 'databases', 'mcp', 'teams', 'compare', 'guide'].map((p) => link(p)).join('')}</div>
<div class="acts"><button type="button" class="ic finder" aria-label="Search all pages" title="Search (Ctrl or ⌘ K)">${icon('find', '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>')}</button><button type="button" class="ic light" aria-label="Switch between light and dark" title="Light or dark">${icon('light', '<path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1-1 1.8v.2h-5v-.2c0-.7-.4-1.3-1-1.8Z"/>')}</button><a class="b get" href="${to}download/"${here === 'download' ? ' aria-current="page"' : ''}>Download</a><a class="b main" href="${to}try/"${here === 'try' ? ' aria-current="page"' : ''}>Try it</a>
<details class="menu"><summary class="ic" aria-label="Menu">${icon('menu', '<path d="M4 8h16M4 16h16"/>')}</summary><div>${['features', 'databases', 'mcp', 'ask-ai', 'teams', 'safety', 'compare', 'guide', 'news', 'download'].map((p) => link(p)).join('')}</div></details></div></nav></div>`
}
/** Before anything is drawn, so that a dark page does not flash white. */
const light = `<script>{let t;try{t=localStorage.getItem('storelight-light')}catch{}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}</script>`
/** The one page that goes on well from each. */
const onward = { features: ['databases', 'See what works with your database'], databases: ['compare', 'Compare it with other clients'], mcp: ['ask-ai', 'Ask AI inside Storelight'], 'ask-ai': ['mcp', 'Use Claude or Cursor instead'], safety: ['guide', 'Read the whole guide'], check: ['safety', 'See how the app protects your data'], teams: ['safety', 'See how your data is protected'], compare: ['features', 'See what it can do'], guide: ['news', 'See what is new'], news: ['guide', 'Read the guide'] }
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
${light}
<link rel="stylesheet" href="../site.css">
<link rel="stylesheet" href="../page.css">${path === 'try' ? '\n<link rel="stylesheet" href="try.css">' : ''}${scripts[path] ? `\n<script type="module" src="../${scripts[path]}.js"></script>` : ''}
</head>
<body class="p-${path}">
${bar('../', path)}
<header><h1>${page.heading}</h1><p>${page.lead ?? page.about}</p></header>
<main${page.raw || path === 'download' ? '' : ' class="long"'}>
${page.raw ? page.raw() : `${path === 'download' ? '' : contents(page.body)}<div class="text">${pictures(polish(html(page.body), path)).trim()}
${path === 'download' ? '' : `<div class="next"><div><h2>Try it now</h2><p>In your browser with a sample shop, or on your computer with one command.</p></div><p class="ways"><a class="button" href="../try/">Try it in your browser</a><code>npx storelight@latest</code></p>
<p class="onward"><a href="../${onward[path][0]}/">${onward[path][1]}</a></p></div>`}</div>`}
</main>
${foot('../')}
<script src="../site.js"></script>
</body>
</html>
`)
}
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['https://chandra-mauli-sharma.github.io/', base, ...Object.keys(pages).map((p) => `${base}${p}/`)].map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`)

const first = 'public/storelight/index.html'
/** The first page shows the newest version that added something, not one with only a few fixes. */
const versions = news.slice(news.indexOf('## ') + 3).split(/^## /m).map((v) => v.trim().split('\n').filter(Boolean))
const [version, ...lines] = versions.find((v) => v.length > 4)
const fresh = `<!--new--><h2>${version.includes('on its way') ? 'On its way in' : 'New in'} ${version.split(' ')[0]}</h2>
${marked.parse(lines.slice(0, 6).join('\n')).trim()}
<p><a href="news/">Every version and what it added</a></p><!--/new-->`
writeFileSync(first, readFileSync(first, 'utf8')
  .replace(/<!--new-->[\s\S]*<!--\/new-->/, () => fresh)
  .replace(/<!--menu-->[\s\S]*<!--\/menu-->/, () => `<!--menu-->${bar('')}<!--/menu-->`)
  .replace(/<footer[\s\S]*<\/footer>/, () => foot('./')))

/** What the search finds: each part of a page, and each point in a list that has a name of its own. */
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replace(/\s+/g, ' ').trim()
const short = (given) => { const text = given.charAt(0).toUpperCase() + given.slice(1); return text.length > 180 ? `${text.slice(0, 180).replace(/\s\S*$/, '')}…` : text }
const index = Object.entries(pages).flatMap(([path, page]) => {
  if (!page.body) return [{ p: names[path], h: page.heading, t: short(page.about), u: `${path}/` }]
  const parts = html(page.body).split(/(?=<h[23] id=)/)
  return [{ p: names[path], h: page.heading, t: short(page.lead ?? page.about), u: `${path}/` }, ...parts.flatMap((part) => {
    const head = /^<h[23] id="([^"]*)">(.*?)<\/h[23]>/.exec(part)
    if (!head) return []
    const at = `${path}/#${head[1]}`
    const rest = part.slice(head[0].length)
    const points = [...rest.matchAll(/<li><strong>(.*?)<\/strong>(.*?)<\/li>/gs)].map(([, name, text]) => ({ p: names[path], h: plain(name).replace(/[:.]$/, ''), t: short(plain(text)), u: `${at}:~:text=${encodeURIComponent(plain(name).replace(/[:.]$/, '')).replaceAll('-', '%2D')}` }))
    return [{ p: names[path], h: plain(head[2]), t: short(plain(rest)), u: at }, ...points]
  })]
})
writeFileSync('public/storelight/search.json', JSON.stringify(index))
