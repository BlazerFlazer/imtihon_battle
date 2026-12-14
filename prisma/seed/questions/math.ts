import type { SeedSubject } from '../types';

// All questions are original and written for this project.
export const math: SeedSubject = {
  slug: 'matematika',
  title: { uz: 'Matematika', ru: 'Математика', en: 'Mathematics' },
  icon: 'sigma',
  topics: [
    {
      slug: 'kvadrat-tenglamalar',
      title: { uz: 'Kvadrat tenglamalar', ru: 'Квадратные уравнения', en: 'Quadratic equations' },
      description: {
        uz: 'Diskriminant, Viyet teoremasi va ildizlarni topish',
        ru: 'Дискриминант, теорема Виета и нахождение корней',
      },
      isPremium: false,
      questions: [
        {
          key: 'math-quad-01',
          text: {
            uz: 'x² − 5x + 6 = 0 tenglama ildizlarining yigʻindisini toping.',
            ru: 'Найдите сумму корней уравнения x² − 5x + 6 = 0.',
          },
          options: ['−5', '1', '6', '5'],
          correct: 3,
          short: {
            uz: 'Viyet teoremasi: x₁ + x₂ = −b/a = 5.',
            ru: 'По теореме Виета x₁ + x₂ = −b/a = 5.',
          },
          full: {
            uz: '1) a = 1, b = −5, c = 6. 2) Viyet teoremasiga koʻra x₁ + x₂ = −b/a = 5. 3) Tekshiruv: ildizlar 2 va 3, ularning yigʻindisi 5.',
            ru: '1) a = 1, b = −5, c = 6. 2) По теореме Виета x₁ + x₂ = −b/a = 5. 3) Проверка: корни 2 и 3, их сумма 5.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-quad-02',
          text: {
            uz: 'x² − 7x + 12 = 0 tenglama ildizlarining koʻpaytmasini toping.',
            ru: 'Найдите произведение корней уравнения x² − 7x + 12 = 0.',
          },
          options: ['7', '−12', '12', '−7'],
          correct: 2,
          short: {
            uz: 'Viyet teoremasi: x₁ · x₂ = c/a = 12.',
            ru: 'По теореме Виета x₁ · x₂ = c/a = 12.',
          },
          full: {
            uz: '1) a = 1, c = 12. 2) x₁ · x₂ = c/a = 12. 3) Tekshiruv: ildizlar 3 va 4, 3 · 4 = 12.',
            ru: '1) a = 1, c = 12. 2) x₁ · x₂ = c/a = 12. 3) Проверка: корни 3 и 4, 3 · 4 = 12.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-quad-03',
          text: { uz: 'x² − 9 = 0 tenglamani yeching.', ru: 'Решите уравнение x² − 9 = 0.' },
          options: [
            '3',
            { uz: '−3 va 3', ru: '−3 и 3' },
            '9',
            { uz: 'Yechimi yoʻq', ru: 'Нет решений' },
          ],
          correct: 1,
          short: {
            uz: 'x² = 9, demak x = 3 yoki x = −3.',
            ru: 'x² = 9, значит x = 3 или x = −3.',
          },
          full: {
            uz: '1) Tenglamani x² = 9 koʻrinishiga keltiramiz. 2) Kvadrati 9 ga teng sonlar ikkita: 3 va −3. 3) Faqat 3 ni yozish — keng tarqalgan xato.',
            ru: '1) Приводим к виду x² = 9. 2) Чисел, квадрат которых равен 9, два: 3 и −3. 3) Записать только 3 — частая ошибка.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-quad-04',
          text: {
            uz: '2x² + 3x − 2 = 0 tenglamaning diskriminantini toping.',
            ru: 'Найдите дискриминант уравнения 2x² + 3x − 2 = 0.',
          },
          options: ['7', '1', '25', '17'],
          correct: 2,
          short: { uz: 'D = b² − 4ac = 9 + 16 = 25.', ru: 'D = b² − 4ac = 9 + 16 = 25.' },
          full: {
            uz: '1) a = 2, b = 3, c = −2. 2) D = 3² − 4 · 2 · (−2) = 9 + 16. 3) D = 25.',
            ru: '1) a = 2, b = 3, c = −2. 2) D = 3² − 4 · 2 · (−2) = 9 + 16. 3) D = 25.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-quad-05',
          text: {
            uz: 'x² + 4x + 5 = 0 tenglama nechta haqiqiy ildizga ega?',
            ru: 'Сколько действительных корней у уравнения x² + 4x + 5 = 0?',
          },
          options: [
            { uz: 'Ikkita', ru: 'Два' },
            { uz: 'Bitta', ru: 'Один' },
            { uz: 'Haqiqiy ildizi yoʻq', ru: 'Нет действительных корней' },
            { uz: 'Cheksiz koʻp', ru: 'Бесконечно много' },
          ],
          correct: 2,
          short: {
            uz: 'D = 16 − 20 = −4 < 0, shuning uchun haqiqiy ildiz yoʻq.',
            ru: 'D = 16 − 20 = −4 < 0, поэтому действительных корней нет.',
          },
          full: {
            uz: '1) D = b² − 4ac = 16 − 4 · 1 · 5 = −4. 2) D < 0 boʻlsa, kvadrat tenglama haqiqiy ildizga ega emas.',
            ru: '1) D = b² − 4ac = 16 − 4 · 1 · 5 = −4. 2) При D < 0 квадратное уравнение не имеет действительных корней.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-quad-06',
          text: {
            uz: 'k ning qanday qiymatida x² − 6x + k = 0 tenglama bitta ildizga ega boʻladi?',
            ru: 'При каком k уравнение x² − 6x + k = 0 имеет ровно один корень?',
          },
          options: ['6', '9', '36', '3'],
          correct: 1,
          short: {
            uz: 'Bitta ildiz uchun D = 0: 36 − 4k = 0, k = 9.',
            ru: 'Один корень при D = 0: 36 − 4k = 0, k = 9.',
          },
          full: {
            uz: '1) D = (−6)² − 4k = 36 − 4k. 2) D = 0 shartidan 4k = 36. 3) k = 9; bunda x = 3.',
            ru: '1) D = (−6)² − 4k = 36 − 4k. 2) Из условия D = 0 получаем 4k = 36. 3) k = 9, при этом x = 3.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-quad-07',
          text: {
            uz: 'x² − x − 20 = 0 tenglamaning katta ildizini toping.',
            ru: 'Найдите больший корень уравнения x² − x − 20 = 0.',
          },
          options: ['−4', '4', '20', '5'],
          correct: 3,
          short: {
            uz: 'x² − x − 20 = (x − 5)(x + 4), ildizlar 5 va −4.',
            ru: 'x² − x − 20 = (x − 5)(x + 4), корни 5 и −4.',
          },
          full: {
            uz: '1) Koʻpaytmasi −20, yigʻindisi 1 boʻlgan sonlar: 5 va −4. 2) (x − 5)(x + 4) = 0. 3) Katta ildiz 5.',
            ru: '1) Числа с произведением −20 и суммой 1: 5 и −4. 2) (x − 5)(x + 4) = 0. 3) Больший корень 5.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-quad-08',
          text: {
            uz: 'x₁ va x₂ — x² − 3x − 4 = 0 tenglamaning ildizlari. x₁² + x₂² ni toping.',
            ru: 'x₁ и x₂ — корни уравнения x² − 3x − 4 = 0. Найдите x₁² + x₂².',
          },
          options: ['1', '17', '9', '25'],
          correct: 1,
          short: {
            uz: 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = 9 + 8 = 17.',
            ru: 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = 9 + 8 = 17.',
          },
          full: {
            uz: '1) Viyet: x₁ + x₂ = 3, x₁x₂ = −4. 2) x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂. 3) 3² − 2 · (−4) = 9 + 8 = 17. Tekshiruv: ildizlar 4 va −1, 16 + 1 = 17.',
            ru: '1) Виет: x₁ + x₂ = 3, x₁x₂ = −4. 2) x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂. 3) 3² − 2 · (−4) = 9 + 8 = 17. Проверка: корни 4 и −1, 16 + 1 = 17.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'math-quad-09',
          text: { uz: '3x² = 12x tenglamani yeching.', ru: 'Решите уравнение 3x² = 12x.' },
          options: [
            { uz: '0 va 4', ru: '0 и 4' },
            '4',
            { uz: '0 va −4', ru: '0 и −4' },
            { uz: '3 va 4', ru: '3 и 4' },
          ],
          correct: 0,
          short: {
            uz: '3x² − 12x = 0, 3x(x − 4) = 0, x = 0 yoki x = 4.',
            ru: '3x² − 12x = 0, 3x(x − 4) = 0, x = 0 или x = 4.',
          },
          full: {
            uz: '1) Hammasini chap tomonga oʻtkazamiz: 3x² − 12x = 0. 2) 3x ni qavsdan chiqaramiz: 3x(x − 4) = 0. 3) x = 0 yoki x = 4. Ikkala tomonni x ga boʻlish x = 0 ildizni yoʻqotadi.',
            ru: '1) Переносим всё влево: 3x² − 12x = 0. 2) Выносим 3x: 3x(x − 4) = 0. 3) x = 0 или x = 4. Деление обеих частей на x теряет корень x = 0.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-quad-10',
          text: {
            uz: 'Ildizlari 2 va −5 boʻlgan keltirilgan kvadrat tenglamani toping.',
            ru: 'Найдите приведённое квадратное уравнение с корнями 2 и −5.',
          },
          options: ['x² − 3x − 10 = 0', 'x² + 3x − 10 = 0', 'x² + 3x + 10 = 0', 'x² − 7x + 10 = 0'],
          correct: 1,
          short: {
            uz: 'p = −(2 + (−5)) = 3, q = 2 · (−5) = −10.',
            ru: 'p = −(2 + (−5)) = 3, q = 2 · (−5) = −10.',
          },
          full: {
            uz: '1) x² + px + q = 0 da p = −(x₁ + x₂), q = x₁x₂. 2) x₁ + x₂ = −3, demak p = 3. 3) x₁x₂ = −10. Javob: x² + 3x − 10 = 0.',
            ru: '1) Для x² + px + q = 0: p = −(x₁ + x₂), q = x₁x₂. 2) x₁ + x₂ = −3, значит p = 3. 3) x₁x₂ = −10. Ответ: x² + 3x − 10 = 0.',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'foizlar',
      title: { uz: 'Foizlar', ru: 'Проценты', en: 'Percentages' },
      description: {
        uz: 'Sonning foizi, narx oʻzgarishi, aralashmalar va omonatlar',
        ru: 'Процент от числа, изменение цены, смеси и вклады',
      },
      isPremium: false,
      questions: [
        {
          key: 'math-pct-01',
          text: { uz: '250 ning 20% ini toping.', ru: 'Найдите 20% от 250.' },
          options: ['50', '25', '20', '125'],
          correct: 0,
          short: { uz: '250 · 0,2 = 50.', ru: '250 · 0,2 = 50.' },
          full: {
            uz: '1) 20% = 0,2. 2) 250 · 0,2 = 50. Boshqa usul: 250 ning 10% i 25, 20% i esa 50.',
            ru: '1) 20% = 0,2. 2) 250 · 0,2 = 50. Другой способ: 10% от 250 — это 25, а 20% — 50.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-pct-02',
          text: {
            uz: 'Mahsulot 80 000 soʻm turadi. 15% chegirmadan keyin uning narxi qancha boʻladi?',
            ru: 'Товар стоит 80 000 сумов. Сколько он будет стоить после скидки 15%?',
          },
          options: ['65 000', '68 000', '72 000', '12 000'],
          correct: 1,
          short: { uz: '80 000 · 0,85 = 68 000.', ru: '80 000 · 0,85 = 68 000.' },
          full: {
            uz: '1) Chegirma: 80 000 · 0,15 = 12 000. 2) Yangi narx: 80 000 − 12 000 = 68 000 soʻm. 12 000 — chegirma miqdori, narx emas.',
            ru: '1) Скидка: 80 000 · 0,15 = 12 000. 2) Новая цена: 80 000 − 12 000 = 68 000 сумов. 12 000 — размер скидки, а не цена.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-pct-03',
          text: {
            uz: '30% i 45 ga teng boʻlgan sonni toping.',
            ru: 'Найдите число, 30% которого равны 45.',
          },
          options: ['135', '15', '150', '75'],
          correct: 2,
          short: { uz: '45 : 0,3 = 150.', ru: '45 : 0,3 = 150.' },
          full: {
            uz: '1) Nomaʼlum sonni x deb olamiz: 0,3x = 45. 2) x = 45 : 0,3 = 150. 3) Tekshiruv: 150 ning 30% i 45.',
            ru: '1) Обозначим число x: 0,3x = 45. 2) x = 45 : 0,3 = 150. 3) Проверка: 30% от 150 — это 45.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-pct-04',
          text: {
            uz: 'Narx 40 000 soʻmdan 50 000 soʻmga koʻtarildi. Narx necha foizga oshdi?',
            ru: 'Цена выросла с 40 000 до 50 000 сумов. На сколько процентов выросла цена?',
          },
          options: ['20%', '10%', '50%', '25%'],
          correct: 3,
          short: { uz: '10 000 : 40 000 = 0,25 = 25%.', ru: '10 000 : 40 000 = 0,25 = 25%.' },
          full: {
            uz: '1) Oʻsish: 50 000 − 40 000 = 10 000. 2) Foiz boshlangʻich narxga nisbatan olinadi: 10 000 : 40 000 = 0,25. 3) Javob 25%. 20% — yangi narxga boʻlganda chiqadigan xato.',
            ru: '1) Рост: 50 000 − 40 000 = 10 000. 2) Процент считается от исходной цены: 10 000 : 40 000 = 0,25. 3) Ответ 25%. 20% получается, если ошибочно делить на новую цену.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-pct-05',
          text: {
            uz: 'Narx avval 10% ga oshirildi, keyin 10% ga kamaytirildi. Natijada narx qanday oʻzgardi?',
            ru: 'Цену сначала повысили на 10%, затем снизили на 10%. Как изменилась цена в итоге?',
          },
          options: [
            { uz: 'Oʻzgarmadi', ru: 'Не изменилась' },
            { uz: '1% ga kamaydi', ru: 'Снизилась на 1%' },
            { uz: '1% ga oshdi', ru: 'Выросла на 1%' },
            { uz: '10% ga kamaydi', ru: 'Снизилась на 10%' },
          ],
          correct: 1,
          short: {
            uz: '1,1 · 0,9 = 0,99, yaʼni 1% ga kamaydi.',
            ru: '1,1 · 0,9 = 0,99, то есть снизилась на 1%.',
          },
          full: {
            uz: '1) Narxni 100 deb olamiz. 2) 10% oshgach: 110. 3) 110 ning 10% i 11, kamaygach: 99. 4) 100 dan 99 ga — 1% ga kamaydi. Ikkinchi foiz yangi narxdan olinadi.',
            ru: '1) Примем цену за 100. 2) После роста на 10%: 110. 3) 10% от 110 — это 11, после снижения: 99. 4) Со 100 до 99 — снижение на 1%. Второй процент берётся от новой цены.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-pct-06',
          text: {
            uz: '1 000 000 soʻm yillik 20% murakkab foiz bilan 2 yilga qoʻyildi. 2 yildan keyin hisobda qancha boʻladi?',
            ru: '1 000 000 сумов положили на 2 года под 20% годовых со сложными процентами. Сколько будет на счёте через 2 года?',
          },
          options: ['1 440 000', '1 400 000', '1 200 000', '1 480 000'],
          correct: 0,
          short: { uz: '1 000 000 · 1,2² = 1 440 000.', ru: '1 000 000 · 1,2² = 1 440 000.' },
          full: {
            uz: '1) 1-yil oxirida: 1 000 000 · 1,2 = 1 200 000. 2) 2-yilda foiz yangi summaga hisoblanadi: 1 200 000 · 1,2 = 1 440 000. 1 400 000 — oddiy foiz bilan hisoblaganda chiqadi.',
            ru: '1) К концу 1-го года: 1 000 000 · 1,2 = 1 200 000. 2) Во 2-й год процент начисляется на новую сумму: 1 200 000 · 1,2 = 1 440 000. 1 400 000 получится при простых процентах.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-pct-07',
          text: {
            uz: 'Sinfda 30 nafar oʻquvchi bor, ulardan 12 nafari qiz. Qizlar sinfning necha foizini tashkil qiladi?',
            ru: 'В классе 30 учеников, из них 12 девочек. Какой процент класса составляют девочки?',
          },
          options: ['12%', '36%', '40%', '60%'],
          correct: 2,
          short: { uz: '12 : 30 = 0,4 = 40%.', ru: '12 : 30 = 0,4 = 40%.' },
          full: {
            uz: '1) Qismni butunga boʻlamiz: 12 : 30 = 0,4. 2) 100 ga koʻpaytiramiz: 40%. 60% — oʻgʻil bolalar ulushi.',
            ru: '1) Делим часть на целое: 12 : 30 = 0,4. 2) Умножаем на 100: 40%. 60% — это доля мальчиков.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-pct-08',
          text: {
            uz: '200 g 15% li tuz eritmasida necha gramm tuz bor?',
            ru: 'Сколько граммов соли в 200 г 15-процентного раствора?',
          },
          options: [
            { uz: '15 g', ru: '15 г' },
            { uz: '20 g', ru: '20 г' },
            { uz: '185 g', ru: '185 г' },
            { uz: '30 g', ru: '30 г' },
          ],
          correct: 3,
          short: { uz: '200 · 0,15 = 30 g.', ru: '200 · 0,15 = 30 г.' },
          full: {
            uz: '1) Eritma konsentratsiyasi — tuzning butun eritmadagi ulushi. 2) Tuz massasi: 200 · 0,15 = 30 g. 3) Qolgan 170 g — suv.',
            ru: '1) Концентрация — доля соли во всём растворе. 2) Масса соли: 200 · 0,15 = 30 г. 3) Остальные 170 г — вода.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-pct-09',
          text: {
            uz: 'A soni B sonidan 25% ga katta. B soni A sonidan necha foizga kichik?',
            ru: 'Число A на 25% больше числа B. На сколько процентов B меньше A?',
          },
          options: ['25%', '20%', '75%', '80%'],
          correct: 1,
          short: {
            uz: 'A = 1,25B, B = 0,8A, demak 20% ga kichik.',
            ru: 'A = 1,25B, B = 0,8A, значит меньше на 20%.',
          },
          full: {
            uz: '1) B = 100 deb olamiz, unda A = 125. 2) Farq 25, lekin endi u A ga nisbatan olinadi: 25 : 125 = 0,2. 3) Javob 20%.',
            ru: '1) Пусть B = 100, тогда A = 125. 2) Разница 25, но теперь её сравнивают с A: 25 : 125 = 0,2. 3) Ответ 20%.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'math-pct-10',
          text: { uz: '2 000 ning 0,5% ini toping.', ru: 'Найдите 0,5% от 2 000.' },
          options: ['100', '1', '10', '0,1'],
          correct: 2,
          short: {
            uz: '0,5% = 0,005; 2 000 · 0,005 = 10.',
            ru: '0,5% = 0,005; 2 000 · 0,005 = 10.',
          },
          full: {
            uz: '1) 1% = 2 000 : 100 = 20. 2) 0,5% — buning yarmi: 10. 100 — 5% ga mos keladi.',
            ru: '1) 1% = 2 000 : 100 = 20. 2) 0,5% — половина этого: 10. 100 соответствует 5%.',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'progressiyalar',
      title: { uz: 'Progressiyalar', ru: 'Прогрессии', en: 'Progressions' },
      description: {
        uz: 'Arifmetik va geometrik progressiyalar, hadlar va yigʻindilar',
        ru: 'Арифметическая и геометрическая прогрессии, члены и суммы',
      },
      isPremium: true,
      questions: [
        {
          key: 'math-prog-01',
          text: {
            uz: 'Arifmetik progressiyada a₁ = 3, d = 4. a₁₀ ni toping.',
            ru: 'В арифметической прогрессии a₁ = 3, d = 4. Найдите a₁₀.',
          },
          options: ['39', '43', '40', '36'],
          correct: 0,
          short: { uz: 'a₁₀ = a₁ + 9d = 3 + 36 = 39.', ru: 'a₁₀ = a₁ + 9d = 3 + 36 = 39.' },
          full: {
            uz: '1) aₙ = a₁ + (n − 1)d. 2) a₁₀ = 3 + 9 · 4 = 39. 43 — (n − 1) oʻrniga n olinganda chiqadigan xato.',
            ru: '1) aₙ = a₁ + (n − 1)d. 2) a₁₀ = 3 + 9 · 4 = 39. 43 получается, если взять n вместо (n − 1).',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-prog-02',
          text: {
            uz: '2, 5, 8, … arifmetik progressiyaning dastlabki 10 ta hadi yigʻindisini toping.',
            ru: 'Найдите сумму первых 10 членов арифметической прогрессии 2, 5, 8, …',
          },
          options: ['145', '155', '290', '160'],
          correct: 1,
          short: {
            uz: 'a₁₀ = 29, S₁₀ = (2 + 29) · 10 : 2 = 155.',
            ru: 'a₁₀ = 29, S₁₀ = (2 + 29) · 10 : 2 = 155.',
          },
          full: {
            uz: '1) d = 3, a₁₀ = 2 + 9 · 3 = 29. 2) Sₙ = (a₁ + aₙ) · n : 2. 3) S₁₀ = 31 · 10 : 2 = 155.',
            ru: '1) d = 3, a₁₀ = 2 + 9 · 3 = 29. 2) Sₙ = (a₁ + aₙ) · n : 2. 3) S₁₀ = 31 · 10 : 2 = 155.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-prog-03',
          text: {
            uz: 'Geometrik progressiyada b₁ = 3, q = 2. b₅ ni toping.',
            ru: 'В геометрической прогрессии b₁ = 3, q = 2. Найдите b₅.',
          },
          options: ['24', '96', '48', '30'],
          correct: 2,
          short: { uz: 'b₅ = b₁ · q⁴ = 3 · 16 = 48.', ru: 'b₅ = b₁ · q⁴ = 3 · 16 = 48.' },
          full: {
            uz: '1) bₙ = b₁ · qⁿ⁻¹. 2) b₅ = 3 · 2⁴ = 3 · 16 = 48. Hadlar: 3, 6, 12, 24, 48.',
            ru: '1) bₙ = b₁ · qⁿ⁻¹. 2) b₅ = 3 · 2⁴ = 3 · 16 = 48. Члены: 3, 6, 12, 24, 48.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-prog-04',
          text: {
            uz: '1 + 2 + 3 + … + 100 yigʻindini hisoblang.',
            ru: 'Вычислите сумму 1 + 2 + 3 + … + 100.',
          },
          options: ['5000', '10100', '5100', '5050'],
          correct: 3,
          short: { uz: 'S = (1 + 100) · 100 : 2 = 5050.', ru: 'S = (1 + 100) · 100 : 2 = 5050.' },
          full: {
            uz: '1) Bu a₁ = 1, d = 1 boʻlgan arifmetik progressiya. 2) Chetki hadlar juftlari yigʻindisi 101 ga teng, juftlar soni 50. 3) 101 · 50 = 5050.',
            ru: '1) Это арифметическая прогрессия с a₁ = 1, d = 1. 2) Суммы пар крайних членов равны 101, пар всего 50. 3) 101 · 50 = 5050.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'math-prog-05',
          text: {
            uz: 'Arifmetik progressiyada a₃ = 7 va a₇ = 19. Progressiya ayirmasini toping.',
            ru: 'В арифметической прогрессии a₃ = 7 и a₇ = 19. Найдите разность прогрессии.',
          },
          options: ['2', '3', '4', '12'],
          correct: 1,
          short: { uz: 'a₇ − a₃ = 4d = 12, d = 3.', ru: 'a₇ − a₃ = 4d = 12, d = 3.' },
          full: {
            uz: '1) a₇ = a₃ + 4d, chunki 3-haddan 7-hadgacha 4 qadam. 2) 4d = 19 − 7 = 12. 3) d = 3.',
            ru: '1) a₇ = a₃ + 4d, так как от 3-го до 7-го члена 4 шага. 2) 4d = 19 − 7 = 12. 3) d = 3.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-prog-06',
          text: {
            uz: '2, 6, 18, … geometrik progressiyaning dastlabki 4 ta hadi yigʻindisini toping.',
            ru: 'Найдите сумму первых 4 членов геометрической прогрессии 2, 6, 18, …',
          },
          options: ['80', '54', '78', '162'],
          correct: 0,
          short: { uz: '2 + 6 + 18 + 54 = 80.', ru: '2 + 6 + 18 + 54 = 80.' },
          full: {
            uz: '1) q = 3, 4-had: 18 · 3 = 54. 2) S₄ = b₁(q⁴ − 1)/(q − 1) = 2 · 80 : 2 = 80. 54 — 4-hadning oʻzi.',
            ru: '1) q = 3, 4-й член: 18 · 3 = 54. 2) S₄ = b₁(q⁴ − 1)/(q − 1) = 2 · 80 : 2 = 80. 54 — это сам 4-й член.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-prog-07',
          text: {
            uz: '8, 4, 2, 1, … cheksiz kamayuvchi geometrik progressiya yigʻindisini toping.',
            ru: 'Найдите сумму бесконечно убывающей геометрической прогрессии 8, 4, 2, 1, …',
          },
          options: ['14', { uz: 'Cheksiz', ru: 'Бесконечна' }, '16', '32'],
          correct: 2,
          short: { uz: 'S = b₁ : (1 − q) = 8 : 0,5 = 16.', ru: 'S = b₁ : (1 − q) = 8 : 0,5 = 16.' },
          full: {
            uz: '1) q = 1/2, |q| < 1, demak yigʻindi chekli. 2) S = b₁ : (1 − q) = 8 : (1/2) = 16. Hadlar soni cheksiz boʻlsa ham, yigʻindi 16 dan oshmaydi.',
            ru: '1) q = 1/2, |q| < 1, значит сумма конечна. 2) S = b₁ : (1 − q) = 8 : (1/2) = 16. Хотя членов бесконечно много, сумма не превышает 16.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'math-prog-08',
          text: {
            uz: '5, 9, 13, …, 101 arifmetik progressiyada nechta had bor?',
            ru: 'Сколько членов в арифметической прогрессии 5, 9, 13, …, 101?',
          },
          options: ['24', '25', '26', '97'],
          correct: 1,
          short: { uz: '(101 − 5) : 4 + 1 = 25.', ru: '(101 − 5) : 4 + 1 = 25.' },
          full: {
            uz: '1) aₙ = 5 + (n − 1) · 4 = 101. 2) (n − 1) · 4 = 96, n − 1 = 24. 3) n = 25. 24 — qadamlar soni, hadlar soni emas.',
            ru: '1) aₙ = 5 + (n − 1) · 4 = 101. 2) (n − 1) · 4 = 96, n − 1 = 24. 3) n = 25. 24 — число шагов, а не членов.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-prog-09',
          text: {
            uz: 'Musbat hadli geometrik progressiyada b₂ = 6 va b₄ = 54. Maxrajni toping.',
            ru: 'В геометрической прогрессии с положительными членами b₂ = 6 и b₄ = 54. Найдите знаменатель.',
          },
          options: ['3', '9', '6', '48'],
          correct: 0,
          short: { uz: 'q² = 54 : 6 = 9, q = 3.', ru: 'q² = 54 : 6 = 9, q = 3.' },
          full: {
            uz: '1) b₄ = b₂ · q². 2) q² = 54 : 6 = 9. 3) Hadlar musbat, shuning uchun q = 3 (q = −3 mos kelmaydi).',
            ru: '1) b₄ = b₂ · q². 2) q² = 54 : 6 = 9. 3) Члены положительны, поэтому q = 3 (q = −3 не подходит).',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'math-prog-10',
          text: {
            uz: 'Quyidagi ketma-ketliklardan qaysi biri arifmetik progressiya?',
            ru: 'Какая из последовательностей является арифметической прогрессией?',
          },
          options: ['1, 4, 9, 16', '2, 4, 8, 16', '7, 4, 1, −2', '1, 1/2, 1/3, 1/4'],
          correct: 2,
          short: {
            uz: '7, 4, 1, −2 da har bir had 3 ga kamayadi: d = −3.',
            ru: 'В 7, 4, 1, −2 каждый член меньше на 3: d = −3.',
          },
          full: {
            uz: '1) Arifmetik progressiyada qoʻshni hadlar ayirmasi oʻzgarmas. 2) 7, 4, 1, −2: ayirma doim −3. 3) 1, 4, 9, 16 — kvadratlar, 2, 4, 8, 16 — geometrik progressiya.',
            ru: '1) В арифметической прогрессии разность соседних членов постоянна. 2) 7, 4, 1, −2: разность всегда −3. 3) 1, 4, 9, 16 — квадраты, 2, 4, 8, 16 — геометрическая прогрессия.',
          },
          difficulty: 'EASY',
        },
      ],
    },
  ],
};
