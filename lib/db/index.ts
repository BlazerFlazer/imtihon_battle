import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client';
import { pgConnectionOptions, runtimeDatabaseUrl } from './url';

/*
 * One Prisma client per server instance, reused across requests (and across hot reloads in dev).
 * On Vercel, DATABASE_URL points at the Supabase transaction pooler (port 6543), so each
 * function instance keeps only a small pool and the pooler fans requests out to Postgres.
 */
function createClient(): PrismaClient {
  const connectionString = runtimeDatabaseUrl();
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.');
  }
  const adapter = new PrismaPg({
    ...pgConnectionOptions(connectionString),
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idleTimeoutMillis: 10_000,
  });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

export const db: PrismaClient = globalForDb.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForDb.prisma = db;

export { Prisma } from './generated/client';
export * from './generated/enums';
export type * from './generated/models';
export type {
  Answer,
  Badge,
  Battle,
  BattleAnswer,
  BattlePlayer,
  DailyQuestion,
  DailyUsage,
  Exam,
  Friendship,
  PaymentRequest,
  Question,
  QuestionReport,
  RateLimitHit,
  Subject,
  TestAttempt,
  Topic,
  TopicStat,
  User,
  UserBadge,
  WeeklyXp,
} from './generated/client';
