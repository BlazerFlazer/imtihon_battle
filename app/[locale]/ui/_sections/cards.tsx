import { Crown, Flame, Medal, Sparkles, Target, Zap } from 'lucide-react';
import { BadgeIcon } from '@/components/badge-icon';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import { Section } from './section';

const leaders = [
  { name: 'Madina Karimova', xp: 4820, pro: true },
  { name: 'Jasur Toʻxtayev', xp: 4415, pro: false },
  { name: 'Sardor Aliyev', xp: 3990, pro: false },
] as const;

export function CardsSection() {
  const used = 8;
  const left = FREE_DAILY_QUESTION_LIMIT - used;

  return (
    <Section
      id="cards"
      title="Карточки, бейджи, аватары"
      description="Карточки — листы бумаги: лежащий лист с мягкой тенью (sheet), напечатанная рамка (outlined) или наклейка с жёсткой тенью (sticker). Лист можно чуть повернуть и прикрепить скотчем. Бейджи — резиновые штампы."
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card tape tilt="left">
          <CardHeader>
            <CardDescription>Bugungi limit</CardDescription>
            <CardTitle className="text-xl">{left} ta savol qoldi</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress
              value={used}
              max={FREE_DAILY_QUESTION_LIMIT}
              tone="warning"
              aria-label={`${FREE_DAILY_QUESTION_LIMIT} tadan ${used} ta ishlatildi`}
            />
            <p className="text-sm text-muted-foreground">
              {FREE_DAILY_QUESTION_LIMIT} tadan {used} tasi ishlatildi. Limit 00:00 da yangilanadi.
            </p>
            <Button variant="pro" leftIcon={<Crown />} fullWidth>
              Cheksiz mashq qilish
            </Button>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="grid size-14 place-items-center rounded-button bg-warning-soft text-warning-ink">
                <Flame className="size-7" />
              </div>
              <div>
                <p className="text-2xl font-extrabold tabular-nums">12 kun</p>
                <p className="text-sm text-muted-foreground">ketma-ket seriya</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-field bg-muted p-4">
                <p className="text-xs font-semibold text-muted-foreground">XP</p>
                <p className="text-xl font-extrabold">
                  <AnimatedNumber value={2480} />
                </p>
              </div>
              <div className="rounded-field bg-muted p-4">
                <p className="text-xs font-semibold text-muted-foreground">Daraja</p>
                <p className="text-xl font-extrabold">7</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="font-semibold">8-darajagacha</span>
                <span className="text-muted-foreground tabular-nums">2480 / 3000</span>
              </div>
              <Progress value={2480} max={3000} aria-label="8-darajagacha 2480 / 3000 XP" />
            </div>
          </CardContent>
        </Card>

        <Card variant="sticker" tilt="right">
          <CardHeader>
            <CardTitle>Haftalik reyting</CardTitle>
            <CardDescription>Toshkent, 11-sinf</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-2">
              {leaders.map((leader, index) => (
                <li
                  key={leader.name}
                  className="flex items-center gap-3 rounded-field p-2 hover:bg-muted"
                >
                  <span className="w-5 text-center text-sm font-extrabold text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <Avatar name={leader.name} pro={leader.pro} />
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{leader.name}</span>
                  {leader.pro ? <Badge variant="pro">PRO</Badge> : null}
                  <span className="text-sm font-extrabold tabular-nums">
                    <AnimatedNumber value={leader.xp} />
                  </span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-card border border-border bg-card p-6 shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          {['FIRST_TEST', 'FIRST_WIN', 'STREAK_7', 'STREAK_30', 'CORRECT_100'].map((code) => (
            <BadgeIcon key={code} code={code} />
          ))}
          <BadgeIcon code="PERFECT_TEST" owned={false} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Matematika</Badge>
          <Badge variant="neutral">10 savol</Badge>
          <Badge variant="success">
            <Target /> 92% aniqlik
          </Badge>
          <Badge variant="warning">
            <Zap /> Zaif mavzu
          </Badge>
          <Badge variant="error">Xato bor</Badge>
          <Badge variant="outline">
            <Medal /> Birinchi gʻalaba
          </Badge>
          <Badge variant="pro">
            <Sparkles /> PRO
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name="Aziza" size="sm" />
          <Avatar name="Bekzod Rahimov" />
          <Avatar name="Dilnoza Yusupova" size="lg" pro />
          <Avatar name="Otabek" size="xl" />
        </div>
      </div>
    </Section>
  );
}
