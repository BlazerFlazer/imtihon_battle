'use client';

import { BarChart3, CalendarDays, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Section } from './section';

export function FormsSection() {
  const [dailyQuestion, setDailyQuestion] = useState(true);
  const [streakReminder, setStreakReminder] = useState(false);
  const [code, setCode] = useState('48A1');
  const codeError = /^\d{0,6}$/.test(code) ? undefined : 'Kod faqat 6 ta raqamdan iborat boʻladi';

  return (
    <Section
      id="forms"
      title="Поля, переключатели, вкладки"
      description="Поля — строки бланка: только линия, на которой пишут; в фокусе она становится синей ручкой. Многострочное поле разлиновано. Ошибка связана с полем через aria-describedby. Вкладки — разделители в папке."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-card border border-border bg-card p-6">
          <Field label="Battle kodi" hint="Oʻqituvchingiz bergan 6 xonali kod">
            <Input inputMode="numeric" placeholder="123456" autoComplete="off" />
          </Field>
          <Field label="Battle kodi" error={codeError}>
            <Input
              inputMode="numeric"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="off"
            />
          </Field>
          <Field label="Savoldagi xato" hint="Nima notoʻgʻri ekanini qisqacha yozing">
            <Textarea placeholder="Masalan: javob B emas, C boʻlishi kerak" />
          </Field>
          <Field label="Oʻchirilgan maydon">
            <Input disabled value="Tahrirlab boʻlmaydi" readOnly />
          </Field>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col divide-y divide-border rounded-card border border-border bg-card">
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <Label htmlFor="daily-question">Kun savoli</Label>
                <p className="text-sm text-muted-foreground">Har kuni ertalab botda bitta savol</p>
              </div>
              <Switch
                id="daily-question"
                checked={dailyQuestion}
                onCheckedChange={setDailyQuestion}
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <Label htmlFor="streak-reminder">Seriya eslatmasi</Label>
                <p className="text-sm text-muted-foreground">
                  Kechqurun, agar bugun mashq qilmagan boʻlsangiz
                </p>
              </div>
              <Switch
                id="streak-reminder"
                checked={streakReminder}
                onCheckedChange={setStreakReminder}
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <Label htmlFor="disabled-switch">Oʻchirilgan</Label>
                <p className="text-sm text-muted-foreground">Holat: disabled</p>
              </div>
              <Switch id="disabled-switch" disabled />
            </div>
          </div>

          <div className="rounded-card border border-border bg-card p-6">
            <Tabs defaultValue="week">
              <TabsList aria-label="Reyting davri" className="w-full sm:w-auto">
                <TabsTrigger value="week">
                  <CalendarDays /> Hafta
                </TabsTrigger>
                <TabsTrigger value="all">
                  <Trophy /> Umumiy
                </TabsTrigger>
                <TabsTrigger value="friends">
                  <BarChart3 /> Doʻstlar
                </TabsTrigger>
              </TabsList>
              <TabsContent value="week" className="text-sm text-muted-foreground">
                Haftalik reyting har dushanba 00:00 da yangilanadi.
              </TabsContent>
              <TabsContent value="all" className="text-sm text-muted-foreground">
                Umumiy reyting butun vaqt davomida toʻplangan XP boʻyicha.
              </TabsContent>
              <TabsContent value="friends" className="text-sm text-muted-foreground">
                Faqat siz qoʻshgan doʻstlar.
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </Section>
  );
}
