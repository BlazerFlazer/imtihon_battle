import { Stat } from '@/components/ui/stat';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OnBoth, Section, Specimen } from './section';

// Sample rows for the kit only; real screens read them from the database.
const rows = [
  { place: 1, name: 'Aziz K.', battles: 14, points: 2840 },
  { place: 2, name: 'Madina R.', battles: 11, points: 2615 },
  { place: 3, name: 'Jasur T.', battles: 12, points: 2390, mine: true },
  { place: 4, name: 'Nilufar I.', battles: 9, points: 1920 },
];

function Ranking() {
  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead className="w-12">Oʻrin</TableHead>
          <TableHead>Oʻyinchi</TableHead>
          <TableHead numeric>Battle</TableHead>
          <TableHead numeric>Ball</TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.place} mine={row.mine}>
            <TableCell numeric className="text-left">
              {row.place}
            </TableCell>
            <TableCell className="font-semibold">{row.name}</TableCell>
            <TableCell numeric>{row.battles}</TableCell>
            <TableCell numeric className="font-semibold">
              {row.points.toLocaleString('ru-RU')}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function DataSection() {
  return (
    <Section
      id="tables"
      title="Таблицы, линии, цифры"
      description="Линии вместо карточек: 2 px под шапкой, 1 px между строками, без углов и зебры. Числа справа моноширинным шрифтом. Своя строка подсвечена лаймом. Крупная цифра ведёт экран."
    >
      <Specimen label="Таблица (данные для примера)">
        <OnBoth>
          <Ranking />
        </OnBoth>
      </Specimen>

      <Specimen label="Список на линиях вместо трёх карточек">
        <ol className="border-t-2 border-border-strong">
          {[
            ['Telegram orqali kiring', 'Parol va roʻyxatdan oʻtish yoʻq', '10 soniya'],
            ['Mavzuni tanlang', '10 ta savol, har biriga izoh', '5 daqiqa'],
            ['Doʻstingizni battlega chaqiring', '6 xonali kod, 15 soniyalik savollar', '3 daqiqa'],
          ].map(([step, what, time]) => (
            <li
              key={step}
              className="grid grid-cols-1 gap-2 border-b border-border py-4 sm:grid-cols-[2fr_3fr_1fr] sm:gap-6"
            >
              <span className="font-semibold">{step}</span>
              <span className="text-ink-soft">{what}</span>
              <span className="data text-sm sm:text-right">{time}</span>
            </li>
          ))}
        </ol>
      </Specimen>

      <Specimen label="Крупные цифры: mono для живых данных, узкий капс для итогов">
        <dl className="flex flex-wrap gap-x-16 gap-y-8 border-y border-border py-6">
          <Stat label="Savol" value="7/10" face="mono" size="lg" />
          <Stat label="Vaqt" value="15" face="mono" size="xl" />
          <Stat label="Ball" value="2 390" face="mono" size="lg" accent />
          <Stat label="Haftalik reytingda" value="3-oʻrin" size="lg" />
        </dl>
      </Specimen>
    </Section>
  );
}
