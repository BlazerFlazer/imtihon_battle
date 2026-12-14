'use client';

import { Info, Swords } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Section } from './section';

export function FeedbackSection() {
  return (
    <Section
      id="feedback"
      title="Загрузка, пустые состояния, диалоги"
      description="Скелетоны вместо полноэкранных спиннеров; пустой экран всегда предлагает следующее действие."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div
          className="flex flex-col gap-4 rounded-card border border-border bg-card p-6"
          aria-busy="true"
          aria-label="Yuklanmoqda"
        >
          <div className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <Skeleton className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
          <Skeleton className="h-12 rounded-button" />
        </div>

        <div className="rounded-card border border-border bg-card">
          <EmptyState
            art="⚔️"
            title="Hali battle oʻynamadingiz"
            description="Doʻstlaringizni chaqiring: kod yoki QR orqali bir daqiqada qoʻshilishadi."
            action={<Button leftIcon={<Swords />}>Battle yaratish</Button>}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-border bg-card p-6">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Dialogni ochish</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <Badge variant="warning" className="self-start">
                Limit tugadi
              </Badge>
              <DialogTitle>Bugungi 15 ta savol ishlatildi</DialogTitle>
              <DialogDescription>
                Ertaga 00:00 da yana 15 ta savol ochiladi. Battlelar limitga kirmaydi — hoziroq
                doʻstlar bilan oʻynashingiz mumkin.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Battlega oʻtish</Button>
              </DialogClose>
              <Button variant="pro">PRO olish</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="XP haqida">
              <Info />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reytingda kuniga birinchi 15 ta mashq savoli hisoblanadi.</TooltipContent>
        </Tooltip>

        <Button
          variant="secondary"
          onClick={() => toast.success('Natija saqlandi', { description: '8 / 10 toʻgʻri javob' })}
        >
          Toast: muvaffaqiyat
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error('Internet aloqasi uzildi', { description: 'Qayta ulanmoqda…' })
          }
        >
          Toast: xato
        </Button>
      </div>
    </Section>
  );
}
