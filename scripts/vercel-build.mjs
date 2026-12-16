// Vercel build: apply migrations, optionally seed once, then build.
// Set SEED_ON_BUILD=1 for a single deploy to load the catalog and demo data, then remove it
// (the seed recreates the 30 demo users each time it runs).
import { execSync } from 'node:child_process';

const run = (command) => execSync(command, { stdio: 'inherit' });

run('pnpm prisma generate');
if (process.env.SB_POSTGRES_URL_NON_POOLING || process.env.DIRECT_URL) {
  run('pnpm prisma migrate deploy');
} else console.warn('No migration database URL: skipping migrations.');
if (process.env.SEED_ON_BUILD === '1') run('pnpm prisma db seed');
run('pnpm next build');
