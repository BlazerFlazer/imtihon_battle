'use client';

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
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Section, Specimen } from './section';

export function FeedbackSection() {
  return (
    <Section
      id="feedback"
      title="Метки, загрузка, окна"
      description="Метки только внутри контента, не над заголовками. Скелетоны вместо полноэкранных спиннеров. Пустой экран: короткий текст и одно действие, без картинок."
    >
      <Specimen label="Метки">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>DTM</Badge>
          <Badge variant="neutral">Matematika</Badge>
          <Badge variant="success">Toʻgʻri</Badge>
          <Badge variant="error">Xato</Badge>
          <Badge variant="warning">Bugun 3 ta qoldi</Badge>
          <Badge variant="outline">12-daraja</Badge>
          <Badge variant="pro">PRO</Badge>
        </div>
      </Specimen>

      <Specimen label="Прогресс">
        <div className="flex max-w-md flex-col gap-4">
          <Progress value={7} max={10} aria-label="7 / 10" />
          <Progress value={64} tone="success" aria-label="64%" />
        </div>
      </Specimen>

      <Specimen label="Загрузка">
        <div className="flex max-w-md flex-col gap-4" aria-busy="true" aria-label="Yuklanmoqda">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Spinner />
        </div>
      </Specimen>

      <Specimen label="Уведомления, окно, подсказка">
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => toast.success('Saqlandi')}>
            Tost: muvaffaqiyat
          </Button>
          <Button variant="secondary" size="sm" onClick={() => toast.error('Internet yoʻq')}>
            Tost: xato
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                Oyna
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Testni tugatish?</DialogTitle>
                <DialogDescription>Javob berilmagan 3 ta savol xato hisoblanadi.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Davom etish</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button>Testni tugatish</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm">
                XP nima?
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Har bir toʻgʻri javob uchun ochko. Reyting shu bilan tuziladi.
            </TooltipContent>
          </Tooltip>
        </div>
      </Specimen>

      <Specimen label="Пустое состояние">
        <EmptyState
          title="Hali xato yoʻq"
          description="Test yeching: notoʻgʻri javoblar shu yerda yigʻiladi va ularni qayta ishlash mumkin."
          action={<Button>Testni boshlash</Button>}
        />
      </Specimen>
    </Section>
  );
}
