import { Section, Specimen } from './section';

const swatches = [
  {
    name: 'Лесной зелёный',
    hex: '#04321E',
    role: 'Фон тёмных экранов: лендинг, батл',
    ink: '#FFFFFF',
  },
  {
    name: 'Белый',
    hex: '#FFFFFF',
    role: 'Фон светлых экранов: тест, профиль, админка',
    ink: '#0B1F15',
    line: true,
  },
  {
    name: 'Текст на светлом',
    hex: '#0B1F15',
    role: 'Основной текст, рамки, линии',
    ink: '#FFFFFF',
  },
  { name: 'Вторичный на светлом', hex: '#4A5A51', role: '7.4:1 на белом', ink: '#FFFFFF' },
  { name: 'Вторичный на тёмном', hex: '#B9C8BF', role: '8.6:1 на лесном', ink: '#04321E' },
  { name: 'Лайм', hex: '#CFF367', role: 'Главное действие экрана и очки', ink: '#0B1F15' },
  {
    name: 'Фуксия',
    hex: '#D72F92',
    role: 'Только батл, ошибки, фирменный градиент',
    ink: '#FFFFFF',
  },
  {
    name: 'Верно на белом',
    hex: '#1F7A3E',
    role: 'Верный ответ и акцентный текст на белом',
    ink: '#FFFFFF',
  },
] as const;

export function PaletteSection() {
  return (
    <Section
      id="palette"
      title="Цвет"
      description="Какой экран тёмный, а какой светлый, решает смысл страницы, а не переключатель темы. Правило 60-30-10: фон, контент, акцент. Лайм занимает не больше десятой части экрана."
    >
      <Specimen label="Палитра">
        <ul className="grid grid-cols-2 border-t border-border sm:grid-cols-4">
          {swatches.map((swatch) => (
            <li key={swatch.hex} className="flex flex-col border-b border-border py-4 pr-4">
              <span
                className="flex h-24 items-end p-2 data text-sm"
                style={{
                  background: swatch.hex,
                  color: swatch.ink,
                  outline: 'line' in swatch ? '1px solid rgb(11 31 21 / 0.12)' : undefined,
                }}
              >
                {swatch.hex}
              </span>
              <span className="mt-2 text-sm font-semibold">{swatch.name}</span>
              <span className="text-sm text-ink-soft">{swatch.role}</span>
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen label="60-30-10 на светлом и тёмном экране">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[
            ['#FFFFFF', '#0B1F15', '#CFF367'],
            ['#04321E', '#FFFFFF', '#CFF367'],
          ].map(([bg, content, accent]) => (
            <div key={bg} className="flex h-10 outline outline-border">
              <span className="w-[60%]" style={{ background: bg }} />
              <span className="w-[30%]" style={{ background: content }} />
              <span className="w-[10%]" style={{ background: accent }} />
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="Фирменный градиент: единственный в продукте. Живой батл, экран победы, OG-картинки">
        <div className="flex h-72 items-end bg-arena p-6 text-white">
          <p className="title text-6xl">15</p>
        </div>
      </Specimen>
    </Section>
  );
}
