import type { SeedSubject } from '../types';

// All questions are original and written for this project. g = 10 m/s² unless stated.
export const physics: SeedSubject = {
  slug: 'fizika',
  title: { uz: 'Fizika', ru: 'Физика', en: 'Physics' },
  icon: 'atom',
  topics: [
    {
      slug: 'kinematika',
      title: { uz: 'Kinematika', ru: 'Кинематика', en: 'Kinematics' },
      description: {
        uz: 'Tezlik, tezlanish, erkin tushish va aylana boʻylab harakat',
        ru: 'Скорость, ускорение, свободное падение и движение по окружности',
      },
      isPremium: false,
      questions: [
        {
          key: 'phys-kin-01',
          text: {
            uz: 'Avtomobil 2 soatda 150 km yoʻl bosdi. Uning oʻrtacha tezligi qancha?',
            ru: 'Автомобиль проехал 150 км за 2 часа. Какова его средняя скорость?',
          },
          options: [
            { uz: '75 km/soat', ru: '75 км/ч' },
            { uz: '300 km/soat', ru: '300 км/ч' },
            { uz: '150 km/soat', ru: '150 км/ч' },
            { uz: '70 km/soat', ru: '70 км/ч' },
          ],
          correct: 0,
          short: { uz: 'v = s/t = 150 : 2 = 75 km/soat.', ru: 'v = s/t = 150 : 2 = 75 км/ч.' },
          full: {
            uz: '1) Oʻrtacha tezlik = butun yoʻl : butun vaqt. 2) 150 km : 2 soat = 75 km/soat.',
            ru: '1) Средняя скорость = весь путь : всё время. 2) 150 км : 2 ч = 75 км/ч.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-kin-02',
          text: { uz: '72 km/soat necha m/s ga teng?', ru: 'Сколько м/с составляет 72 км/ч?' },
          options: [
            { uz: '7,2 m/s', ru: '7,2 м/с' },
            { uz: '20 m/s', ru: '20 м/с' },
            { uz: '36 m/s', ru: '36 м/с' },
            { uz: '72 m/s', ru: '72 м/с' },
          ],
          correct: 1,
          short: { uz: '72 : 3,6 = 20 m/s.', ru: '72 : 3,6 = 20 м/с.' },
          full: {
            uz: '1) 1 km = 1000 m, 1 soat = 3600 s. 2) 72 · 1000 : 3600 = 20 m/s. Qisqa qoida: km/soatni 3,6 ga boʻling.',
            ru: '1) 1 км = 1000 м, 1 ч = 3600 с. 2) 72 · 1000 : 3600 = 20 м/с. Короткое правило: км/ч делим на 3,6.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-kin-03',
          text: {
            uz: 'Jism tinch holatdan 2 m/s² tezlanish bilan harakatlana boshladi. 5 s dan keyin uning tezligi qancha?',
            ru: 'Тело начинает движение из покоя с ускорением 2 м/с². Какова его скорость через 5 с?',
          },
          options: [
            { uz: '2,5 m/s', ru: '2,5 м/с' },
            { uz: '7 m/s', ru: '7 м/с' },
            { uz: '10 m/s', ru: '10 м/с' },
            { uz: '25 m/s', ru: '25 м/с' },
          ],
          correct: 2,
          short: { uz: 'v = at = 2 · 5 = 10 m/s.', ru: 'v = at = 2 · 5 = 10 м/с.' },
          full: {
            uz: '1) v = v₀ + at, v₀ = 0. 2) v = 2 · 5 = 10 m/s.',
            ru: '1) v = v₀ + at, v₀ = 0. 2) v = 2 · 5 = 10 м/с.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-kin-04',
          text: {
            uz: 'Tinch holatdan 2 m/s² tezlanish bilan harakatlangan jism 5 s da qancha yoʻl bosadi?',
            ru: 'Какой путь пройдёт за 5 с тело, движущееся из покоя с ускорением 2 м/с²?',
          },
          options: [
            { uz: '10 m', ru: '10 м' },
            { uz: '25 m', ru: '25 м' },
            { uz: '50 m', ru: '50 м' },
            { uz: '12,5 m', ru: '12,5 м' },
          ],
          correct: 1,
          short: { uz: 's = at²/2 = 2 · 25 : 2 = 25 m.', ru: 's = at²/2 = 2 · 25 : 2 = 25 м.' },
          full: {
            uz: '1) v₀ = 0 boʻlganda s = at²/2. 2) s = 2 · 5² : 2 = 25 m. 50 m — 2 ga boʻlish unutilganda chiqadi.',
            ru: '1) При v₀ = 0 путь s = at²/2. 2) s = 2 · 5² : 2 = 25 м. 50 м получается, если забыть деление на 2.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-kin-05',
          text: {
            uz: 'Jism 45 m balandlikdan boshlangʻich tezliksiz tushmoqda. U qancha vaqtda yerga tushadi?',
            ru: 'Тело падает без начальной скорости с высоты 45 м. За какое время оно упадёт на землю?',
          },
          options: [
            { uz: '3 s', ru: '3 с' },
            { uz: '4,5 s', ru: '4,5 с' },
            { uz: '9 s', ru: '9 с' },
            { uz: '2 s', ru: '2 с' },
          ],
          correct: 0,
          short: { uz: 't = √(2h/g) = √9 = 3 s.', ru: 't = √(2h/g) = √9 = 3 с.' },
          full: {
            uz: '1) h = gt²/2, bundan t = √(2h/g). 2) t = √(2 · 45 : 10) = √9 = 3 s.',
            ru: '1) h = gt²/2, откуда t = √(2h/g). 2) t = √(2 · 45 : 10) = √9 = 3 с.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-kin-06',
          text: {
            uz: 'Toʻp 20 m/s tezlik bilan vertikal yuqoriga otildi. U qanday maksimal balandlikka koʻtariladi?',
            ru: 'Мяч брошен вертикально вверх со скоростью 20 м/с. На какую максимальную высоту он поднимется?',
          },
          options: [
            { uz: '10 m', ru: '10 м' },
            { uz: '20 m', ru: '20 м' },
            { uz: '40 m', ru: '40 м' },
            { uz: '2 m', ru: '2 м' },
          ],
          correct: 1,
          short: { uz: 'h = v²/(2g) = 400 : 20 = 20 m.', ru: 'h = v²/(2g) = 400 : 20 = 20 м.' },
          full: {
            uz: '1) Eng yuqori nuqtada tezlik 0. 2) v² = 2gh, h = v²/(2g). 3) h = 20² : 20 = 20 m.',
            ru: '1) В верхней точке скорость равна 0. 2) v² = 2gh, h = v²/(2g). 3) h = 20² : 20 = 20 м.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-kin-07',
          text: {
            uz: 'Avtomobil tezligini 4 s ichida 20 m/s dan 0 gacha tekis kamaytirdi. Tezlanish moduli qancha?',
            ru: 'Автомобиль равномерно снизил скорость с 20 м/с до 0 за 4 с. Каков модуль ускорения?',
          },
          options: [
            { uz: '80 m/s²', ru: '80 м/с²' },
            { uz: '4 m/s²', ru: '4 м/с²' },
            { uz: '5 m/s²', ru: '5 м/с²' },
            { uz: '0,2 m/s²', ru: '0,2 м/с²' },
          ],
          correct: 2,
          short: { uz: 'a = Δv/t = 20 : 4 = 5 m/s².', ru: 'a = Δv/t = 20 : 4 = 5 м/с².' },
          full: {
            uz: '1) a = (v − v₀)/t = (0 − 20) : 4 = −5 m/s². 2) Minus — tormozlanish belgisi, modul 5 m/s².',
            ru: '1) a = (v − v₀)/t = (0 − 20) : 4 = −5 м/с². 2) Минус означает торможение, модуль 5 м/с².',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-kin-08',
          text: {
            uz: 'Jism aylanani 2 s da bir marta toʻliq aylanib chiqadi. Aylanish chastotasi qancha?',
            ru: 'Тело совершает один полный оборот за 2 с. Какова частота вращения?',
          },
          options: [
            { uz: '2 Hz', ru: '2 Гц' },
            { uz: '0,5 Hz', ru: '0,5 Гц' },
            { uz: '4 Hz', ru: '4 Гц' },
            { uz: 'π Hz', ru: 'π Гц' },
          ],
          correct: 1,
          short: { uz: 'ν = 1/T = 1 : 2 = 0,5 Hz.', ru: 'ν = 1/T = 1 : 2 = 0,5 Гц.' },
          full: {
            uz: '1) Davr T = 2 s — bir aylanish vaqti. 2) Chastota — 1 s dagi aylanishlar soni: ν = 1/T = 0,5 Hz.',
            ru: '1) Период T = 2 с — время одного оборота. 2) Частота — число оборотов за 1 с: ν = 1/T = 0,5 Гц.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-kin-09',
          text: {
            uz: 'Oraliq masofa 200 km boʻlgan ikki avtomobil bir-biriga qarab 60 km/soat va 40 km/soat tezlik bilan yoʻlga chiqdi. Ular qancha vaqtdan keyin uchrashadi?',
            ru: 'Два автомобиля, расстояние между которыми 200 км, выехали навстречу друг другу со скоростями 60 км/ч и 40 км/ч. Через сколько времени они встретятся?',
          },
          options: [
            { uz: '5 soat', ru: '5 ч' },
            { uz: '10 soat', ru: '10 ч' },
            { uz: '1 soat', ru: '1 ч' },
            { uz: '2 soat', ru: '2 ч' },
          ],
          correct: 3,
          short: { uz: 't = 200 : (60 + 40) = 2 soat.', ru: 't = 200 : (60 + 40) = 2 ч.' },
          full: {
            uz: '1) Qarama-qarshi harakatda yaqinlashish tezligi: 60 + 40 = 100 km/soat. 2) t = 200 : 100 = 2 soat. 10 soat — tezliklar ayirmasi olinganda chiqadi.',
            ru: '1) При встречном движении скорость сближения: 60 + 40 = 100 км/ч. 2) t = 200 : 100 = 2 ч. 10 ч получится, если взять разность скоростей.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-kin-10',
          text: {
            uz: 'Jism koordinatasi x = 5 + 3t (m) qonun boʻyicha oʻzgaradi. t = 4 s da jism koordinatasi qancha?',
            ru: 'Координата тела меняется по закону x = 5 + 3t (м). Какова координата при t = 4 с?',
          },
          options: [
            { uz: '12 m', ru: '12 м' },
            { uz: '17 m', ru: '17 м' },
            { uz: '20 m', ru: '20 м' },
            { uz: '32 m', ru: '32 м' },
          ],
          correct: 1,
          short: { uz: 'x = 5 + 3 · 4 = 17 m.', ru: 'x = 5 + 3 · 4 = 17 м.' },
          full: {
            uz: '1) x₀ = 5 m — boshlangʻich koordinata, v = 3 m/s. 2) x(4) = 5 + 12 = 17 m. 12 m — bosib oʻtilgan yoʻl, koordinata emas.',
            ru: '1) x₀ = 5 м — начальная координата, v = 3 м/с. 2) x(4) = 5 + 12 = 17 м. 12 м — пройденный путь, а не координата.',
          },
          difficulty: 'EASY',
        },
      ],
    },
    {
      slug: 'dinamika',
      title: { uz: 'Dinamika', ru: 'Динамика', en: 'Dynamics' },
      description: {
        uz: 'Nyuton qonunlari, ishqalanish, elastiklik va impuls',
        ru: 'Законы Ньютона, трение, упругость и импульс',
      },
      isPremium: false,
      questions: [
        {
          key: 'phys-dyn-01',
          text: {
            uz: 'Massasi 4 kg boʻlgan jismga 3 m/s² tezlanish beradigan kuch qancha?',
            ru: 'Какая сила сообщает телу массой 4 кг ускорение 3 м/с²?',
          },
          options: [
            { uz: '7 N', ru: '7 Н' },
            { uz: '12 N', ru: '12 Н' },
            { uz: '1,33 N', ru: '1,33 Н' },
            { uz: '0,75 N', ru: '0,75 Н' },
          ],
          correct: 1,
          short: { uz: 'F = ma = 4 · 3 = 12 N.', ru: 'F = ma = 4 · 3 = 12 Н.' },
          full: {
            uz: '1) Nyutonning ikkinchi qonuni: F = ma. 2) F = 4 kg · 3 m/s² = 12 N.',
            ru: '1) Второй закон Ньютона: F = ma. 2) F = 4 кг · 3 м/с² = 12 Н.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-dyn-02',
          text: {
            uz: 'Massasi 5 kg boʻlgan tinch turgan jismning ogʻirligi qancha?',
            ru: 'Каков вес покоящегося тела массой 5 кг?',
          },
          options: [
            { uz: '5 N', ru: '5 Н' },
            { uz: '0,5 N', ru: '0,5 Н' },
            { uz: '50 N', ru: '50 Н' },
            { uz: '500 N', ru: '500 Н' },
          ],
          correct: 2,
          short: { uz: 'P = mg = 5 · 10 = 50 N.', ru: 'P = mg = 5 · 10 = 50 Н.' },
          full: {
            uz: '1) Tinch turgan jism uchun ogʻirlik P = mg. 2) P = 5 · 10 = 50 N. Massa (kg) va ogʻirlik (N) — turli kattaliklar.',
            ru: '1) Для покоящегося тела вес P = mg. 2) P = 5 · 10 = 50 Н. Масса (кг) и вес (Н) — разные величины.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-dyn-03',
          text: {
            uz: '20 N kuch jismga 4 m/s² tezlanish beradi. Jism massasi qancha?',
            ru: 'Сила 20 Н сообщает телу ускорение 4 м/с². Какова масса тела?',
          },
          options: [
            { uz: '80 kg', ru: '80 кг' },
            { uz: '16 kg', ru: '16 кг' },
            { uz: '24 kg', ru: '24 кг' },
            { uz: '5 kg', ru: '5 кг' },
          ],
          correct: 3,
          short: { uz: 'm = F/a = 20 : 4 = 5 kg.', ru: 'm = F/a = 20 : 4 = 5 кг.' },
          full: {
            uz: '1) F = ma dan m = F/a. 2) m = 20 : 4 = 5 kg.',
            ru: '1) Из F = ma следует m = F/a. 2) m = 20 : 4 = 5 кг.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-dyn-04',
          text: {
            uz: 'Nyutonning uchinchi qonuniga koʻra, ikki jismning oʻzaro taʼsir kuchlari…',
            ru: 'По третьему закону Ньютона силы взаимодействия двух тел…',
          },
          options: [
            {
              uz: 'modul jihatdan teng, qarama-qarshi yoʻnalgan va turli jismlarga qoʻyilgan',
              ru: 'равны по модулю, противоположно направлены и приложены к разным телам',
            },
            {
              uz: 'teng va bir jismga qoʻyilgan, shuning uchun bir-birini muvozanatlaydi',
              ru: 'равны и приложены к одному телу, поэтому уравновешивают друг друга',
            },
            {
              uz: 'massasi katta jismning kuchi kattaroq',
              ru: 'больше у тела с большей массой',
            },
            {
              uz: 'faqat jismlar tinch turganda teng',
              ru: 'равны, только если тела покоятся',
            },
          ],
          correct: 0,
          short: {
            uz: 'Taʼsir va aks taʼsir kuchlari teng, qarama-qarshi va turli jismlarga qoʻyilgan.',
            ru: 'Действие и противодействие равны, противоположны и приложены к разным телам.',
          },
          full: {
            uz: '1) F₁₂ = −F₂₁. 2) Kuchlar turli jismlarga qoʻyilgani uchun bir-birini muvozanatlamaydi. 3) Qonun har qanday harakatda bajariladi.',
            ru: '1) F₁₂ = −F₂₁. 2) Силы приложены к разным телам, поэтому не уравновешивают друг друга. 3) Закон выполняется при любом движении.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-dyn-05',
          text: {
            uz: 'Massasi 10 kg boʻlgan quti gorizontal sirt boʻylab sirpanmoqda, ishqalanish koeffitsiyenti 0,2. Ishqalanish kuchi qancha?',
            ru: 'Ящик массой 10 кг скользит по горизонтальной поверхности, коэффициент трения 0,2. Чему равна сила трения?',
          },
          options: [
            { uz: '2 N', ru: '2 Н' },
            { uz: '20 N', ru: '20 Н' },
            { uz: '50 N', ru: '50 Н' },
            { uz: '200 N', ru: '200 Н' },
          ],
          correct: 1,
          short: { uz: 'F = μmg = 0,2 · 10 · 10 = 20 N.', ru: 'F = μmg = 0,2 · 10 · 10 = 20 Н.' },
          full: {
            uz: '1) Gorizontal sirtda bosim kuchi N = mg = 100 N. 2) Sirpanish ishqalanishi F = μN = 0,2 · 100 = 20 N.',
            ru: '1) На горизонтальной поверхности сила давления N = mg = 100 Н. 2) Сила трения скольжения F = μN = 0,2 · 100 = 20 Н.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-dyn-06',
          text: {
            uz: 'Bikrligi 200 N/m boʻlgan prujina 5 sm ga choʻzildi. Elastiklik kuchi qancha?',
            ru: 'Пружину жёсткостью 200 Н/м растянули на 5 см. Какова сила упругости?',
          },
          options: [
            { uz: '1000 N', ru: '1000 Н' },
            { uz: '40 N', ru: '40 Н' },
            { uz: '10 N', ru: '10 Н' },
            { uz: '4 N', ru: '4 Н' },
          ],
          correct: 2,
          short: { uz: 'F = kx = 200 · 0,05 = 10 N.', ru: 'F = kx = 200 · 0,05 = 10 Н.' },
          full: {
            uz: '1) Choʻzilishni metrga oʻtkazamiz: 5 sm = 0,05 m. 2) Guk qonuni: F = kx = 200 · 0,05 = 10 N. 1000 N — santimetr metrga oʻtkazilmaganda chiqadi.',
            ru: '1) Переводим удлинение в метры: 5 см = 0,05 м. 2) Закон Гука: F = kx = 200 · 0,05 = 10 Н. 1000 Н получится, если не перевести сантиметры.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-dyn-07',
          text: {
            uz: 'Massasi 2 kg boʻlgan toʻp 3 m/s tezlik bilan harakatlanmoqda. Uning impulsi qancha?',
            ru: 'Мяч массой 2 кг движется со скоростью 3 м/с. Каков его импульс?',
          },
          options: [
            { uz: '6 kg·m/s', ru: '6 кг·м/с' },
            { uz: '1,5 kg·m/s', ru: '1,5 кг·м/с' },
            { uz: '9 kg·m/s', ru: '9 кг·м/с' },
            { uz: '5 kg·m/s', ru: '5 кг·м/с' },
          ],
          correct: 0,
          short: { uz: 'p = mv = 2 · 3 = 6 kg·m/s.', ru: 'p = mv = 2 · 3 = 6 кг·м/с.' },
          full: {
            uz: '1) Impuls p = mv. 2) p = 2 · 3 = 6 kg·m/s. Impuls vektor: yoʻnalishi tezlik bilan bir xil.',
            ru: '1) Импульс p = mv. 2) p = 2 · 3 = 6 кг·м/с. Импульс — вектор, направлен так же, как скорость.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-dyn-08',
          text: {
            uz: '3 m/s tezlik bilan harakatlanayotgan jismga taʼsir etuvchi kuchlarning teng taʼsir etuvchisi nolga teng. Jism qanday harakat qiladi?',
            ru: 'Равнодействующая сил, действующих на тело, движущееся со скоростью 3 м/с, равна нулю. Как будет двигаться тело?',
          },
          options: [
            { uz: 'Asta-sekin toʻxtaydi', ru: 'Постепенно остановится' },
            { uz: 'Tezlanish bilan harakatlanadi', ru: 'Будет ускоряться' },
            {
              uz: '3 m/s tezlik bilan tekis va toʻgʻri chiziqli',
              ru: 'Равномерно и прямолинейно со скоростью 3 м/с',
            },
            { uz: 'Aylana boʻylab harakatlanadi', ru: 'Будет двигаться по окружности' },
          ],
          correct: 2,
          short: {
            uz: 'Nyutonning birinchi qonuni: kuchlar muvozanatda boʻlsa, tezlik oʻzgarmaydi.',
            ru: 'Первый закон Ньютона: если силы скомпенсированы, скорость не меняется.',
          },
          full: {
            uz: '1) Teng taʼsir etuvchi kuch nol boʻlsa, a = F/m = 0. 2) Tezlik oʻzgarmaydi: jism 3 m/s bilan toʻgʻri chiziq boʻylab harakatini davom ettiradi. Toʻxtash uchun kuch kerak.',
            ru: '1) Если равнодействующая равна нулю, a = F/m = 0. 2) Скорость не меняется: тело продолжает двигаться прямолинейно со скоростью 3 м/с. Чтобы остановиться, нужна сила.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-dyn-09',
          text: {
            uz: 'Lift yuqoriga 2 m/s² tezlanish bilan harakatlanmoqda. Undagi 60 kg massali odamning ogʻirligi qancha?',
            ru: 'Лифт движется вверх с ускорением 2 м/с². Каков вес человека массой 60 кг в этом лифте?',
          },
          options: [
            { uz: '600 N', ru: '600 Н' },
            { uz: '480 N', ru: '480 Н' },
            { uz: '720 N', ru: '720 Н' },
            { uz: '120 N', ru: '120 Н' },
          ],
          correct: 2,
          short: { uz: 'P = m(g + a) = 60 · 12 = 720 N.', ru: 'P = m(g + a) = 60 · 12 = 720 Н.' },
          full: {
            uz: '1) Odamga N (yuqoriga) va mg (pastga) taʼsir qiladi: N − mg = ma. 2) N = m(g + a) = 60 · 12 = 720 N. 3) Ogʻirlik polga bosim kuchi, u N ga teng: 720 N. 480 N — lift pastga tezlanganda boʻladi.',
            ru: '1) На человека действуют N (вверх) и mg (вниз): N − mg = ma. 2) N = m(g + a) = 60 · 12 = 720 Н. 3) Вес — сила давления на пол, он равен N: 720 Н. 480 Н было бы при ускорении вниз.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'phys-dyn-10',
          text: {
            uz: 'Jismga 3 s davomida 10 N kuch taʼsir qildi. Jism impulsining oʻzgarishi qancha?',
            ru: 'На тело в течение 3 с действовала сила 10 Н. Чему равно изменение импульса тела?',
          },
          options: [
            { uz: '30 kg·m/s', ru: '30 кг·м/с' },
            { uz: '3,3 kg·m/s', ru: '3,3 кг·м/с' },
            { uz: '13 kg·m/s', ru: '13 кг·м/с' },
            { uz: '7 kg·m/s', ru: '7 кг·м/с' },
          ],
          correct: 0,
          short: { uz: 'Δp = FΔt = 10 · 3 = 30 kg·m/s.', ru: 'Δp = FΔt = 10 · 3 = 30 кг·м/с.' },
          full: {
            uz: '1) Kuch impulsi impuls oʻzgarishiga teng: Δp = FΔt. 2) Δp = 10 · 3 = 30 kg·m/s (= 30 N·s).',
            ru: '1) Импульс силы равен изменению импульса тела: Δp = FΔt. 2) Δp = 10 · 3 = 30 кг·м/с (= 30 Н·с).',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'elektr-toki',
      title: { uz: 'Elektr toki', ru: 'Электрический ток', en: 'Electric current' },
      description: {
        uz: 'Om qonuni, ulanishlar, quvvat va Joul–Lens qonuni',
        ru: 'Закон Ома, соединения, мощность и закон Джоуля–Ленца',
      },
      isPremium: true,
      questions: [
        {
          key: 'phys-el-01',
          text: {
            uz: 'Qarshiligi 4 Ω boʻlgan rezistorga 12 V kuchlanish berildi. Tok kuchi qancha?',
            ru: 'К резистору сопротивлением 4 Ом приложено напряжение 12 В. Какова сила тока?',
          },
          options: [
            { uz: '48 A', ru: '48 А' },
            { uz: '3 A', ru: '3 А' },
            { uz: '0,33 A', ru: '0,33 А' },
            { uz: '16 A', ru: '16 А' },
          ],
          correct: 1,
          short: { uz: 'I = U/R = 12 : 4 = 3 A.', ru: 'I = U/R = 12 : 4 = 3 А.' },
          full: {
            uz: '1) Zanjir qismi uchun Om qonuni: I = U/R. 2) I = 12 : 4 = 3 A.',
            ru: '1) Закон Ома для участка цепи: I = U/R. 2) I = 12 : 4 = 3 А.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-el-02',
          text: {
            uz: '3 Ω va 6 Ω li rezistorlar ketma-ket ulangan. Umumiy qarshilik qancha?',
            ru: 'Резисторы 3 Ом и 6 Ом соединены последовательно. Каково общее сопротивление?',
          },
          options: [
            { uz: '2 Ω', ru: '2 Ом' },
            { uz: '18 Ω', ru: '18 Ом' },
            { uz: '9 Ω', ru: '9 Ом' },
            { uz: '3 Ω', ru: '3 Ом' },
          ],
          correct: 2,
          short: {
            uz: 'Ketma-ket: R = R₁ + R₂ = 9 Ω.',
            ru: 'Последовательно: R = R₁ + R₂ = 9 Ом.',
          },
          full: {
            uz: '1) Ketma-ket ulanishda tok bir xil, kuchlanishlar qoʻshiladi. 2) Shuning uchun R = R₁ + R₂ = 3 + 6 = 9 Ω.',
            ru: '1) При последовательном соединении ток одинаков, напряжения складываются. 2) Поэтому R = R₁ + R₂ = 3 + 6 = 9 Ом.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-el-03',
          text: {
            uz: '3 Ω va 6 Ω li rezistorlar parallel ulangan. Umumiy qarshilik qancha?',
            ru: 'Резисторы 3 Ом и 6 Ом соединены параллельно. Каково общее сопротивление?',
          },
          options: [
            { uz: '2 Ω', ru: '2 Ом' },
            { uz: '9 Ω', ru: '9 Ом' },
            { uz: '4,5 Ω', ru: '4,5 Ом' },
            { uz: '18 Ω', ru: '18 Ом' },
          ],
          correct: 0,
          short: {
            uz: 'R = R₁R₂/(R₁ + R₂) = 18 : 9 = 2 Ω.',
            ru: 'R = R₁R₂/(R₁ + R₂) = 18 : 9 = 2 Ом.',
          },
          full: {
            uz: '1) Parallel ulanishda 1/R = 1/R₁ + 1/R₂ = 1/3 + 1/6 = 1/2. 2) R = 2 Ω. Umumiy qarshilik eng kichik rezistordan ham kichik boʻladi.',
            ru: '1) При параллельном соединении 1/R = 1/R₁ + 1/R₂ = 1/3 + 1/6 = 1/2. 2) R = 2 Ом. Общее сопротивление меньше наименьшего из резисторов.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-el-04',
          text: {
            uz: '220 V kuchlanishda ishlaydigan choynakdan 5 A tok oʻtadi. Choynak quvvati qancha?',
            ru: 'Через чайник, работающий при напряжении 220 В, течёт ток 5 А. Какова мощность чайника?',
          },
          options: [
            { uz: '44 W', ru: '44 Вт' },
            { uz: '1100 W', ru: '1100 Вт' },
            { uz: '225 W', ru: '225 Вт' },
            { uz: '215 W', ru: '215 Вт' },
          ],
          correct: 1,
          short: { uz: 'P = UI = 220 · 5 = 1100 W.', ru: 'P = UI = 220 · 5 = 1100 Вт.' },
          full: {
            uz: '1) Elektr quvvati P = UI. 2) P = 220 · 5 = 1100 W = 1,1 kW.',
            ru: '1) Электрическая мощность P = UI. 2) P = 220 · 5 = 1100 Вт = 1,1 кВт.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-el-05',
          text: {
            uz: 'Oʻtkazgichdan 10 s davomida 2 A tok oʻtdi. Oʻtkazgich koʻndalang kesimidan qancha zaryad oʻtgan?',
            ru: 'По проводнику 10 с шёл ток 2 А. Какой заряд прошёл через поперечное сечение проводника?',
          },
          options: [
            { uz: '5 C', ru: '5 Кл' },
            { uz: '0,2 C', ru: '0,2 Кл' },
            { uz: '20 C', ru: '20 Кл' },
            { uz: '12 C', ru: '12 Кл' },
          ],
          correct: 2,
          short: { uz: 'q = It = 2 · 10 = 20 C.', ru: 'q = It = 2 · 10 = 20 Кл.' },
          full: {
            uz: '1) Tok kuchi — vaqt birligida oʻtgan zaryad: I = q/t. 2) q = It = 2 · 10 = 20 C (kulon).',
            ru: '1) Сила тока — заряд за единицу времени: I = q/t. 2) q = It = 2 · 10 = 20 Кл.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'phys-el-06',
          text: {
            uz: '100 W li lampa 10 soat yondi. U qancha elektr energiyasi sarfladi?',
            ru: 'Лампа мощностью 100 Вт горела 10 часов. Сколько электроэнергии она израсходовала?',
          },
          options: [
            { uz: '1 kVt·soat', ru: '1 кВт·ч' },
            { uz: '10 kVt·soat', ru: '10 кВт·ч' },
            { uz: '0,1 kVt·soat', ru: '0,1 кВт·ч' },
            { uz: '1000 kVt·soat', ru: '1000 кВт·ч' },
          ],
          correct: 0,
          short: {
            uz: 'W = Pt = 0,1 kVt · 10 soat = 1 kVt·soat.',
            ru: 'W = Pt = 0,1 кВт · 10 ч = 1 кВт·ч.',
          },
          full: {
            uz: '1) 100 W = 0,1 kVt. 2) W = Pt = 0,1 · 10 = 1 kVt·soat. 1000 — vattni kilovattga oʻtkazmaganda chiqadi (1000 Vt·soat = 1 kVt·soat).',
            ru: '1) 100 Вт = 0,1 кВт. 2) W = Pt = 0,1 · 10 = 1 кВт·ч. 1000 получится без перевода ватт в киловатты (1000 Вт·ч = 1 кВт·ч).',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-el-07',
          text: {
            uz: 'Simning uzunligi 2 marta oshirilsa (material va koʻndalang kesim oʻzgarmasa), uning qarshiligi qanday oʻzgaradi?',
            ru: 'Как изменится сопротивление проволоки, если её длину увеличить в 2 раза (материал и сечение те же)?',
          },
          options: [
            { uz: '2 marta kamayadi', ru: 'Уменьшится в 2 раза' },
            { uz: '2 marta oshadi', ru: 'Увеличится в 2 раза' },
            { uz: 'Oʻzgarmaydi', ru: 'Не изменится' },
            { uz: '4 marta oshadi', ru: 'Увеличится в 4 раза' },
          ],
          correct: 1,
          short: {
            uz: 'R = ρl/S, qarshilik uzunlikka proporsional.',
            ru: 'R = ρl/S, сопротивление пропорционально длине.',
          },
          full: {
            uz: '1) R = ρl/S. 2) ρ va S oʻzgarmaydi, l ikki marta oshadi. 3) Demak R ham 2 marta oshadi.',
            ru: '1) R = ρl/S. 2) ρ и S не меняются, l увеличивается вдвое. 3) Значит, R тоже увеличится в 2 раза.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-el-08',
          text: {
            uz: 'Qarshiligi 10 Ω boʻlgan oʻtkazgichdan 5 s davomida 2 A tok oʻtdi. Ajralib chiqqan issiqlik miqdori qancha?',
            ru: 'Через проводник сопротивлением 10 Ом 5 с шёл ток 2 А. Какое количество теплоты выделилось?',
          },
          options: [
            { uz: '100 J', ru: '100 Дж' },
            { uz: '400 J', ru: '400 Дж' },
            { uz: '20 J', ru: '20 Дж' },
            { uz: '200 J', ru: '200 Дж' },
          ],
          correct: 3,
          short: { uz: 'Q = I²Rt = 4 · 10 · 5 = 200 J.', ru: 'Q = I²Rt = 4 · 10 · 5 = 200 Дж.' },
          full: {
            uz: '1) Joul–Lens qonuni: Q = I²Rt. 2) Q = 2² · 10 · 5 = 200 J. 100 J — tok kuchi kvadratga oshirilmaganda chiqadi.',
            ru: '1) Закон Джоуля–Ленца: Q = I²Rt. 2) Q = 2² · 10 · 5 = 200 Дж. 100 Дж получится, если не возвести ток в квадрат.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'phys-el-09',
          text: {
            uz: 'Har birining qarshiligi 6 Ω boʻlgan uchta bir xil rezistor parallel ulangan. Umumiy qarshilik qancha?',
            ru: 'Три одинаковых резистора по 6 Ом соединены параллельно. Каково общее сопротивление?',
          },
          options: [
            { uz: '18 Ω', ru: '18 Ом' },
            { uz: '2 Ω', ru: '2 Ом' },
            { uz: '3 Ω', ru: '3 Ом' },
            { uz: '6 Ω', ru: '6 Ом' },
          ],
          correct: 1,
          short: { uz: 'R = 6 : 3 = 2 Ω.', ru: 'R = 6 : 3 = 2 Ом.' },
          full: {
            uz: '1) n ta bir xil rezistor parallel ulansa, R = R₁/n. 2) R = 6 : 3 = 2 Ω. 18 Ω — ketma-ket ulanishning javobi.',
            ru: '1) Для n одинаковых резисторов параллельно R = R₁/n. 2) R = 6 : 3 = 2 Ом. 18 Ом — ответ для последовательного соединения.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'phys-el-10',
          text: {
            uz: 'Ikkita lampa parallel ulangan: 60 W va 100 W (ikkalasi ham 220 V ga moʻljallangan). Qaysi lampaning qarshiligi kattaroq?',
            ru: 'Две лампы 60 Вт и 100 Вт (обе на 220 В) включены параллельно. У какой лампы сопротивление больше?',
          },
          options: [
            { uz: '100 W li lampaning', ru: 'У лампы 100 Вт' },
            { uz: 'Qarshiliklar teng', ru: 'Сопротивления равны' },
            { uz: '60 W li lampaning', ru: 'У лампы 60 Вт' },
            { uz: 'Aniqlab boʻlmaydi', ru: 'Определить нельзя' },
          ],
          correct: 2,
          short: {
            uz: 'R = U²/P: quvvat kichik boʻlsa, qarshilik katta.',
            ru: 'R = U²/P: чем меньше мощность, тем больше сопротивление.',
          },
          full: {
            uz: '1) Bir xil kuchlanishda P = U²/R, bundan R = U²/P. 2) 60 W: R = 48 400 : 60 ≈ 807 Ω. 3) 100 W: R = 48 400 : 100 = 484 Ω. Demak, 60 W li lampaning qarshiligi katta.',
            ru: '1) При одинаковом напряжении P = U²/R, откуда R = U²/P. 2) 60 Вт: R = 48 400 : 60 ≈ 807 Ом. 3) 100 Вт: R = 48 400 : 100 = 484 Ом. Значит, больше сопротивление у лампы 60 Вт.',
          },
          difficulty: 'HARD',
        },
      ],
    },
  ],
};
