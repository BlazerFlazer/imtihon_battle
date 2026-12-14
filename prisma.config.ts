import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Same precedence as Next.js: .env.local overrides .env. On Vercel the variables are already set.
loadEnv({ path: ['.env.local', '.env'], quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed/index.ts',
  },
  // Migrations need the direct (non-pooled) connection. Left undefined when absent so that
  // `prisma generate` still works in builds without database access.
  datasource: { url: process.env.DIRECT_URL },
});
