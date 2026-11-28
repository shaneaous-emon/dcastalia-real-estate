// Local Postgres for development/testing (not used in production).
import EmbeddedPostgres from 'embedded-postgres'
const pg = new EmbeddedPostgres({ databaseDir: process.env.LOCAL_PG_DIR || '/tmp/dre-pg', user: 'postgres', password: 'postgres', port: 5432, persistent: true })
try { await pg.initialise() } catch {}
await pg.start()
try { await pg.createDatabase('dre') } catch {}
console.log('Local Postgres running on 5432 (db: dre)')
process.on('SIGINT', async () => { await pg.stop(); process.exit(0) })
setInterval(() => {}, 1 << 30)
