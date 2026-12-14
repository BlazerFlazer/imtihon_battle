// Imported first by the seed so variables are loaded before lib/db reads DATABASE_URL.
import { config as loadEnv } from 'dotenv';

loadEnv({ path: ['.env.local', '.env'], quiet: true });
