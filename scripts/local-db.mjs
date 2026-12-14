// Starts a real PostgreSQL 17 for local development, without Docker or a system install.
// Data lives in ./.local-db. Matches DATABASE_URL / DIRECT_URL in .env.example (port 5434).
// Usage: pnpm db:local  (keep it running in its own terminal)
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import path from 'node:path';

const PORT = 5434;
const dir = path.resolve('.local-db');
const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: 'imtihon',
  password: 'imtihon',
  port: PORT,
  persistent: true,
  // Force UTF-8: on localized Windows initdb otherwise inherits the ANSI code page (e.g. WIN1251).
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  // Prisma stores UTC; keep the OS time zone out of the server session.
  postgresFlags: ['-c', 'timezone=UTC'],
  onLog: () => {},
});

const fresh = !existsSync(path.join(dir, 'PG_VERSION'));
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase('imtihon');
console.log(
  `PostgreSQL ready: postgresql://imtihon:imtihon@localhost:${PORT}/imtihon  (Ctrl+C to stop)`,
);

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30);
