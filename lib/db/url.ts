import { SUPABASE_ROOT_CA } from './supabase-ca';

/*
 * Database URLs. The Vercel ↔ Supabase integration is connected with the `SB_` prefix and
 * provides pooler URLs that work from Vercel (the direct db.<ref>.supabase.co host is IPv6-only);
 * they win over hand-set DATABASE_URL / DIRECT_URL.
 */
export function runtimeDatabaseUrl(): string | undefined {
  return process.env.SB_POSTGRES_PRISMA_URL || process.env.DATABASE_URL || undefined;
}

/**
 * node-postgres turns `sslmode=require` in the URL into full verification against Node's CA store,
 * which lacks Supabase's root. For Supabase hosts, verify against that root instead (the URL's
 * sslmode would override an explicit `ssl` option, so it is removed).
 */
export function pgConnectionOptions(url: string): {
  connectionString: string;
  ssl?: { ca: string };
} {
  const parsed = new URL(url);
  const isSupabase = /\.supabase\.(com|co)$/.test(parsed.hostname);
  if (!isSupabase || parsed.searchParams.get('sslmode') === 'disable')
    return { connectionString: url };
  parsed.searchParams.delete('sslmode');
  return { connectionString: parsed.toString(), ssl: { ca: SUPABASE_ROOT_CA } };
}
