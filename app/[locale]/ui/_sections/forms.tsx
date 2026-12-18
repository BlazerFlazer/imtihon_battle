'use client';

import { useState } from 'react';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OnBoth, Section, Specimen } from './section';

function Fields() {
  const [code, setCode] = useState('');
  const [attempt, setAttempt] = useState(0);
  const wrong = code.length === 6 && code !== '482913';

  return (
    <div className="flex max-w-md flex-col gap-6">
      <Field label="Xona kodi" hint="6 ta raqam. Kodni battle yaratgan odamdan oling.">
        <Input inputMode="numeric" placeholder="000 000" className="data" />
      </Field>
      <Field
        label="Kod: введите не 482913, чтобы увидеть ошибку"
        error={wrong ? 'Bunday xona yoʻq. Kodni tekshiring.' : undefined}
        shakeKey={attempt}
      >
        <Input
          value={code}
          inputMode="numeric"
          className="data"
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, '').slice(0, 6);
            setCode(next);
            if (next.length === 6) setAttempt((value) => value + 1);
          }}
        />
      </Field>
      <Field label="Фокус (статичная копия)">
        <Input
          defaultValue="Aziz"
          className="border-border-strong outline-2 outline-offset-2 outline-ring outline-solid"
        />
      </Field>
      <Field label="Недоступно">
        <Input disabled defaultValue="Telegram ID: avtomatik" />
      </Field>
      <Field label="Savoldagi xato" hint="Qisqa yozing: qaysi javob notoʻgʻri va nima uchun.">
        <Textarea />
      </Field>
    </div>
  );
}

export function FormsSection() {
  const [reminders, setReminders] = useState(true);

  return (
    <Section
      id="forms"
      title="Поля и вкладки"
      description="Поле: рамка 2 px, углы 4 px. Подпись сверху, подсказка или ошибка снизу. Ошибка трясёт поле и красит рамку в фуксию. Форма спрашивает минимум: вход только через Telegram."
    >
      <Specimen label="Поля на белом и на лесном экране">
        <OnBoth>
          <Fields />
        </OnBoth>
      </Specimen>

      <Specimen label="Переключатель: прямоугольник, ручка пружинит и сжимается при нажатии">
        <div className="flex flex-wrap items-center gap-8">
          <div className="flex items-center gap-4">
            <Switch id="kit-reminders" checked={reminders} onCheckedChange={setReminders} />
            <Label htmlFor="kit-reminders">Kunlik eslatma</Label>
          </div>
          <div className="flex items-center gap-4">
            <Switch id="kit-off" disabled />
            <Label htmlFor="kit-off" className="text-ink-soft">
              Недоступен
            </Label>
          </div>
        </div>
      </Specimen>

      <Specimen label="Вкладки: слова на линии, активная стоит на полосе 3 px">
        <Tabs defaultValue="tests">
          <TabsList>
            <TabsTrigger value="tests">Testlar</TabsTrigger>
            <TabsTrigger value="battles">Battlelar</TabsTrigger>
            <TabsTrigger value="badges">Nishonlar</TabsTrigger>
          </TabsList>
          <TabsContent value="tests" className="text-ink-soft">
            Testlar tarixi shu yerda.
          </TabsContent>
          <TabsContent value="battles" className="text-ink-soft">
            Battlelar tarixi shu yerda.
          </TabsContent>
          <TabsContent value="badges" className="text-ink-soft">
            Nishonlar shu yerda.
          </TabsContent>
        </Tabs>
      </Specimen>
    </Section>
  );
}
