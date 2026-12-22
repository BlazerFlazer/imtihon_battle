import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { getPathname, Link } from '@/i18n/navigation';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isProActive } from '@/lib/auth/users';
import { db, type Prisma } from '@/lib/db';
import { formatDay, formatNumber } from '@/lib/shared/format';
import { UserActions } from './_components/user-actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.users');
  return { title: t('metaTitle') };
}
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
  const locale = await getLocale();
  const t = await getTranslations('admin');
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
    `/admin/users?q=${encodeURIComponent(search)}&filter=${filter}&page=${next}`;

  return (
    <>
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('users.metaTitle')}</h1>
      <p className="mt-1 text-ink-soft">{t('total', { count: total })}</p>
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        action={getPathname({ href: '/admin/users', locale })}
      >
        <input
          name="q"
          defaultValue={search}
          placeholder={t('users.placeholder')}
          className="min-h-12 flex-1 rounded-xs border-2 border-input bg-background px-3 text-sm"
          aria-label={t('search')}
        />
        <select
          name="filter"
          defaultValue={filter}
          className="min-h-12 rounded-xs border-2 border-input bg-background px-3 text-sm"
          aria-label={t('users.filter')}
        >
          <option value="">{t('users.all')}</option>
          <option value="pro">PRO</option>
          <option value="banned">{t('users.banned')}</option>
        </select>
        <Button type="submit" variant="secondary">
          {t('search')}
        </Button>
      </form>

      <ul className="mt-4 flex flex-col divide-y divide-border border-y-2 border-border-strong">
        {users.map((user) => {
          const name = [user.firstName, user.lastName].filter(Boolean).join(' ');
          const pro = isProActive(user, now);
          return (
            <li key={user.id} className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={name} src={user.photoUrl} pro={pro} />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    <span className="truncate">{name}</span>
                    {pro ? <Badge variant="pro">PRO</Badge> : null}
                    {user.isBanned ? <Badge variant="error">{t('users.banned')}</Badge> : null}
                  </p>
                  <p className="flex flex-wrap gap-x-3 text-xs text-ink-soft">
                    {user.username ? <span>@{user.username}</span> : null}
                    <span className="data">ID {user.telegramId.toString()}</span>
                    <span>{t('users.levelN', { level: user.level })}</span>
                    <span className="data">{formatNumber(user.xp, locale)} XP</span>
                    <span>{formatDay(user.createdAt, locale)}</span>
                    {pro && user.proUntil ? (
                      <span>{t('users.proUntil', { date: formatDay(user.proUntil, locale) })}</span>
                    ) : null}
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
        {users.length === 0 ? <li className="py-6 text-ink-soft">{t('users.nobody')}</li> : null}
      </ul>
      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-center gap-2" aria-label={t('pages')}>
          {pageNumber > 1 ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber - 1)}>{t('prev')}</Link>
            </Button>
          ) : null}
          <span className="text-sm font-semibold tabular-nums">
            {pageNumber} / {pages}
          </span>
          {pageNumber < pages ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber + 1)}>{t('next')}</Link>
            </Button>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
