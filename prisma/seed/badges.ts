import type { LocalizedText } from '../../lib/shared/localized';

export interface SeedBadge {
  code: string;
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const badges: SeedBadge[] = [
  {
    code: 'FIRST_TEST',
    icon: '🎯',
    title: { uz: 'Birinchi qadam', ru: 'Первый шаг', en: 'First step' },
    description: {
      uz: 'Birinchi testni yakunladingiz',
      ru: 'Вы завершили первый тест',
      en: 'Finished your first test',
    },
  },
  {
    code: 'FIRST_WIN',
    icon: '🏆',
    title: { uz: 'Birinchi gʻalaba', ru: 'Первая победа', en: 'First win' },
    description: {
      uz: 'Battleda birinchi oʻrinni egalladingiz',
      ru: 'Вы заняли первое место в батле',
      en: 'Won a battle',
    },
  },
  {
    code: 'STREAK_7',
    icon: '🔥',
    title: { uz: '7 kun ketma-ket', ru: '7 дней подряд', en: '7-day streak' },
    description: {
      uz: 'Bir hafta davomida har kuni mashq qildingiz',
      ru: 'Занимались каждый день целую неделю',
      en: 'Practised every day for a week',
    },
  },
  {
    code: 'STREAK_30',
    icon: '⚡',
    title: { uz: '30 kunlik seriya', ru: '30 дней подряд', en: '30-day streak' },
    description: {
      uz: 'Bir oy davomida bir kun ham qoldirmadingiz',
      ru: 'Целый месяц без единого пропуска',
      en: 'A whole month without missing a day',
    },
  },
  {
    code: 'CORRECT_100',
    icon: '💯',
    title: { uz: '100 ta toʻgʻri javob', ru: '100 верных ответов', en: '100 correct answers' },
    description: {
      uz: 'Jami 100 ta savolga toʻgʻri javob berdingiz',
      ru: 'Всего 100 правильных ответов',
      en: 'Answered 100 questions correctly',
    },
  },
  {
    code: 'PERFECT_TEST',
    icon: '⭐',
    title: { uz: 'Mukammal natija', ru: 'Идеальный результат', en: 'Perfect score' },
    description: {
      uz: 'Testda 10 tadan 10 ta toʻgʻri javob',
      ru: '10 из 10 верных ответов в тесте',
      en: '10 out of 10 in a test',
    },
  },
  {
    code: 'LUCKY',
    icon: '',
    title: { uz: 'Omadli', ru: 'Везунчик', en: 'Lucky' },
    description: {
      uz: 'Battledan keyin kamdan-kam chiqadigan sovgʻa',
      ru: 'Редкая награда после батла',
      en: 'A rare reward after a battle',
    },
  },
  {
    code: 'YUZLIK',
    icon: '',
    title: { uz: 'Yuzlik', ru: 'Сотня', en: 'Hundred' },
    description: {
      uz: 'Bir haftada roppa-rosa 100 ta toʻgʻri javob',
      ru: 'Ровно 100 верных ответов за неделю',
      en: 'Exactly 100 correct answers in one week',
    },
  },
];
