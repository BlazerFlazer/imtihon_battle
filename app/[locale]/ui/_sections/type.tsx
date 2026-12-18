import { Section, Specimen } from './section';

const scale = [
  { cls: 'text-7xl', px: 160 },
  { cls: 'text-6xl', px: 128 },
  { cls: 'text-5xl', px: 96 },
  { cls: 'text-4xl', px: 64 },
  { cls: 'text-3xl', px: 48 },
  { cls: 'text-2xl', px: 32 },
] as const;

const spacing = [8, 16, 24, 32, 48, 64, 96, 128];

export function TypeSection() {
  return (
    <Section
      id="type"
      title="Шрифты и сетка"
      description="Fira Sans Extra Condensed для заголовков и крупных цифр, Golos Text для интерфейса, JetBrains Mono только для данных. Все три с кириллицей; знак ʻ для Golos добавлен заплаткой."
    >
      <Specimen label="Заголовки: класс title, капс, узкий и тяжёлый. 160 / 128 / 96 на лендинге, 64 / 48 в приложении">
        <div className="flex flex-col gap-4 overflow-hidden">
          {scale.map(({ cls, px }) => (
            <div key={cls} className="flex items-baseline gap-4 border-b border-border pb-4">
              <span className="w-12 shrink-0 data text-xs text-ink-soft">{px}</span>
              <p className={`title ${cls} whitespace-nowrap`}>15 soniya</p>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="Узбекская латиница и кириллица">
        <div className="flex flex-col gap-4">
          <p className="title text-4xl">Oʻzbekiston. Gʻalaba. Qoʻshiq</p>
          <p className="title text-4xl">Ўзбекистон. Ғалаба. Қўшиқ. Ҳа</p>
          <p className="max-w-prose text-base">
            Golos Text: Savolga javob bering va natijani koʻring. Oʻquvchi, gʻolib, toʻgʻri.
            Ответьте на вопрос и посмотрите разбор. Ўқувчи, ғолиб, тўғри.
          </p>
          <p className="max-w-prose text-sm text-ink-soft">
            Вторичный текст 14 px: подсказки, подписи к цифрам, даты.
          </p>
        </div>
      </Specimen>

      <Specimen label="Данные: JetBrains Mono с tabular-nums">
        <dl className="flex flex-wrap gap-12">
          <div className="flex flex-col-reverse gap-2">
            <dt className="text-sm text-ink-soft">Таймер</dt>
            <dd className="data text-5xl font-semibold">00:15</dd>
          </div>
          <div className="flex flex-col-reverse gap-2">
            <dt className="text-sm text-ink-soft">Код комнаты</dt>
            <dd className="data text-5xl font-semibold">482 913</dd>
          </div>
        </dl>
      </Specimen>

      <Specimen label="12 колонок, контент по левому краю. Отступы между колонками 16 px на телефоне, 24 px с 768 px">
        <div className="grid-12">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} className="h-16 bg-primary-soft text-center data text-xs leading-16">
              {index + 1}
            </span>
          ))}
          <span className="col-span-12 mt-4 bg-foreground p-2 text-sm text-background md:col-span-7">
            col-span-7: заголовок лендинга
          </span>
          <span className="col-span-12 mt-4 bg-surface-2 p-2 text-sm md:col-span-5">
            col-span-5: живой вопрос
          </span>
        </div>
      </Specimen>

      <Specimen label="Шкала отступов 8 px. Других значений нет">
        <ul className="flex flex-col gap-2">
          {spacing.map((px) => (
            <li key={px} className="flex items-center gap-4">
              <span className="w-12 data text-xs text-ink-soft">{px}</span>
              <span className="h-4 bg-foreground" style={{ width: px }} />
            </li>
          ))}
        </ul>
      </Specimen>
    </Section>
  );
}
