/**
 * Save and bring back a complete version of the site: content (database) and media files.
 * The code of a version is its git tag; this covers everything that lives in the admin.
 *
 *   node scripts/version.mjs save v1.3       writes _backups/v1.3/ (content.json + media/)
 *   node scripts/version.mjs restore v1.3    puts that content back into the local database
 *   node scripts/version.mjs list
 *
 * Admin users and enquiries are never saved or touched. Restore only runs on a local database, and it
 * first saves what is there now as _backups/before-restore-<time>, so a restore can be undone too.
 */
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const root = path.resolve(import.meta.dirname, '..')
const dir = path.join(root, '_backups')
const media = path.join(root, 'media')
const require = createRequire(fs.realpathSync(path.join(root, 'node_modules/@payloadcms/db-postgres/package.json')))
const pg = require('pg')
const [cmd, name] = process.argv.slice(2)
const SKIP = /^(payload_|users|leads)/

if (cmd === 'list') {
  for (const v of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const f = path.join(dir, v, 'content.json')
    if (!fs.existsSync(f)) continue
    const j = JSON.parse(fs.readFileSync(f, 'utf8'))
    console.log(`${v}  ${j.savedAt}  clients ${j.tables.clients?.length ?? 0}, works ${j.tables.works?.length ?? 0}`)
  }
  process.exit(0)
}
if (!['save', 'restore'].includes(cmd) || !/^[\w.-]+$/.test(name || '')) {
  console.error('Use: node scripts/version.mjs save|restore <version>   or   list')
  process.exit(1)
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
await db.connect()

async function save(v) {
  const out = path.join(dir, v)
  if (fs.existsSync(out)) throw new Error(`${v} is already saved. A saved version is never overwritten: use the next number.`)
  const { rows } = await db.query("select table_name t from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1")
  const tables = {}
  for (const { t } of rows) if (!SKIP.test(t)) tables[t] = (await db.query(`select row_to_json(x) r from "${t}" x`)).rows.map((x) => x.r)
  fs.mkdirSync(out, { recursive: true })
  fs.writeFileSync(path.join(out, 'content.json'), JSON.stringify({ version: v, savedAt: new Date().toISOString(), tables }))
  if (fs.existsSync(media)) fs.cpSync(media, path.join(out, 'media'), { recursive: true })
  console.log(`Saved ${v}: ${tables.clients?.length ?? 0} clients, ${tables.works?.length ?? 0} works, ${tables.media?.length ?? 0} media files`)
}

async function restore(v) {
  if (!/@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(process.env.DATABASE_URL || '')) throw new Error('Restore only runs on a local database.')
  const src = path.join(dir, v)
  const { tables } = JSON.parse(fs.readFileSync(path.join(src, 'content.json'), 'utf8'))
  await save(`before-restore-${new Date().toISOString().replace(/[:.]/g, '-')}`)
  await db.query('begin')
  await db.query("set local session_replication_role = 'replica'")
  const names = Object.keys(tables)
  // Delete, not truncate cascade: cascade would also empty tables we promise to leave alone.
  for (const t of names) await db.query(`delete from "${t}"`)
  for (const t of names) {
    if (tables[t].length) await db.query(`insert into "${t}" select * from json_populate_recordset(null::"${t}", $1::json)`, [JSON.stringify(tables[t])])
    const seq = (await db.query("select pg_get_serial_sequence($1, column_name) s from information_schema.columns where table_schema='public' and table_name=$2 and column_name='id'", [`"${t}"`, t])).rows[0]?.s
    if (seq) await db.query(`select setval($1, coalesce((select max(id) from "${t}"), 0) + 1, false)`, [seq])
  }
  await db.query('commit')
  if (fs.existsSync(path.join(src, 'media'))) fs.cpSync(path.join(src, 'media'), media, { recursive: true })
  console.log(`Restored ${v}. Restart the site to see it.`)
}

try {
  await (cmd === 'save' ? save(name) : restore(name))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  await db.end()
}
