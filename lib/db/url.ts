/*
 * Database URLs. The Vercel ↔ Supabase integration is connected with the `SB_` prefix and
 * provides pooler URLs that work from Vercel (the direct db.<ref>.supabase.co host is IPv6-only);
 * they win over hand-set DATABASE_URL / DIRECT_URL.
 */
export function runtimeDatabaseUrl(): string | undefined {
  return process.env.SB_POSTGRES_PRISMA_URL || process.env.DATABASE_URL || undefined;
}
