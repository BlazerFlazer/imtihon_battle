import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isProActive } from '@/lib/auth/users';
import { db, type Prisma } from '@/lib/db';
import { formatDayUz } from '@/lib/shared/format';
import { UserActions } from './_components/user-actions';

export const metadata: Metadata = { title: 'Foydalanuvchilar' };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 30;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { q = '', filter = '', page = '1' } = await searchParams;
  const search = q.trim().replace(/^@/, '').slice(0, 60);
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const now = new Date();
  const where: Prisma.UserWhereInput = {
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { username: { contains: search, mode: 'insensitive' } },
            ...(/^\d{3,20}$/.test(search) ? [{ telegramId: BigInt(search) }] : []),
          ],
        }
      : {}),
    ...(filter === 'pro' ? { proUntil: { gt: now } } : {}),
    ...(filter === 'banned' ? { isBanned: true } : {}),
  };
  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (pageNumber - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (next: number) =>
    `/admin/users?q=${encodeURIComponent(search)}&filter=${filter}&page=${next}` as Route;

  return (
    <>
      <h1 className="text-2xl sm:text-[1.75rem]">Foydalanuvchilar</h1>
      <p className="mt-1 text-muted-foreground">{total} ta</p>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" action="/admin/users">
        <input
          name="q"
          defaultValue={search}
          placeholder="Ism, @username yoki Telegram ID"
          className="min-h-12 flex-1 rounded-field border border-input bg-card px-3 text-sm"
          aria-label="Qidirish"
        />
        <select
          name="filter"
          defaultValue={filter}
          className="min-h-12 rounded-field border border-input bg-card px-3 text-sm"
          aria-label="Filtr"
        >
          <option value="">Hammasi</option>
          <option value="pro">PRO</option>
          <option value="banned">Bloklangan</option>
        </select>
        <Button type="submit" variant="secondary">
          Qidirish
        </Button>
      </form>

      <ul className="mt-4 flex flex-col divide-y divide-dashed divide-border rounded-card border-2 border-border-strong bg-card">
        {users.map((user) => {
          const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
          const pro = isProActive(user, now);
          return (
            <li key={user.id} className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={name} src={user.photoUrl} pro={pro} />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    <span className="truncate">{name}</span>
                    {pro ? <Badge variant="pro">PRO</Badge> : null}
                    {user.isBanned ? <Badge variant="error">Bloklangan</Badge> : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user.username ? `@${user.username} · ` : ''}ID {user.telegramId.toString()} ·{' '}
                    {user.level}-daraja · {user.xp} XP · {formatDayUz(user.createdAt)}
                    {pro && user.proUntil ? ` · PRO ${formatDayUz(user.proUntil)} gacha` : ''}
                  </p>
                </div>
              </div>
              <UserActions
                id={user.id}
                name={user.firstName}
                isPro={pro}
                isBanned={user.isBanned}
                isAdmin={user.role === 'ADMIN'}
              />
            </li>
          );
        })}
        {users.length === 0 ? (
          <li className="p-6 text-center font-hand text-xl leading-snug text-primary-ink">
            Hech kim topilmadi.
          </li>
        ) : null}
      </ul>
      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-center gap-2" aria-label="Sahifalar">
          {pageNumber > 1 ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber - 1)}>Oldingi</Link>
            </Button>
          ) : null}
          <span className="text-sm font-semibold tabular-nums">
            {pageNumber} / {pages}
          </span>
          {pageNumber < pages ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber + 1)}>Keyingi</Link>
            </Button>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
