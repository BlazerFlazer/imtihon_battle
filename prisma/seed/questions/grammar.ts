import type { SeedSubject } from '../types';

// All sentences are original and written for this project.
// Question text and options are English; explanations are in Uzbek and Russian.
export const grammar: SeedSubject = {
  slug: 'grammar',
  title: { uz: 'Grammatika', ru: 'Грамматика', en: 'Grammar' },
  icon: 'spell-check',
  topics: [
    {
      slug: 'tenses',
      title: { uz: 'Zamonlar', ru: 'Времена', en: 'Tenses' },
      description: {
        uz: 'Present, Past va Future zamonlarining Simple, Continuous va Perfect shakllari',
        ru: 'Формы Simple, Continuous и Perfect в настоящем, прошедшем и будущем',
      },
      isPremium: false,
      questions: [
        {
          key: 'gr-tense-01',
          text: { en: 'By the time we arrived at the cinema, the film ___.' },
          options: [
            'had already started',
            'has already started',
            'already starts',
            'was already starting',
          ],
          correct: 0,
          short: {
            uz: 'Oʻtmishdagi boshqa harakatdan oldin tugagan harakat — Past Perfect.',
            ru: 'Действие, завершившееся до другого действия в прошлом, — Past Perfect.',
          },
          full: {
            uz: '1) "By the time we arrived" — oʻtmishdagi nuqta. 2) Film undan oldin boshlangan, shuning uchun had + V3: had already started. 3) Present Perfect hozirgi zamon bilan bogʻlanadi, bu yerda mos emas.',
            ru: '1) "By the time we arrived" — момент в прошлом. 2) Фильм начался раньше этого момента, поэтому had + V3: had already started. 3) Present Perfect связан с настоящим и здесь не подходит.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-tense-02',
          text: { en: 'She ___ in London since 2019.' },
          options: ['lives', 'is living', 'has lived', 'lived'],
          correct: 2,
          short: {
            uz: '"since" bilan oʻtmishda boshlanib hozirgacha davom etayotgan holat — Present Perfect.',
            ru: 'С "since" для состояния, начавшегося в прошлом и длящегося до сих пор, — Present Perfect.',
          },
          full: {
            uz: '1) "since 2019" — boshlangʻich nuqta, holat hozir ham davom etmoqda. 2) Bunday holatda have/has + V3: has lived. 3) Present Simple (lives) "since" bilan ishlatilmaydi.',
            ru: '1) "since 2019" — начальная точка, состояние продолжается сейчас. 2) В таком случае have/has + V3: has lived. 3) Present Simple (lives) с "since" не употребляется.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-tense-03',
          text: { en: 'Look at those dark clouds! It ___ rain.' },
          options: ['will', 'rains', 'is going to', 'is raining'],
          correct: 2,
          short: {
            uz: 'Hozirgi belgiga asoslangan bashorat — be going to.',
            ru: 'Прогноз на основе того, что видно сейчас, — be going to.',
          },
          full: {
            uz: '1) Gapda dalil bor: qora bulutlar koʻrinib turibdi. 2) Koʻrinib turgan dalilga asoslangan bashorat uchun "be going to" ishlatiladi. 3) "will" koʻproq fikr yoki taxmin uchun.',
            ru: '1) В предложении есть признак: видны тёмные тучи. 2) Для прогноза по видимым признакам используется "be going to". 3) "will" — скорее для мнения или предположения.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-tense-04',
          text: { en: 'I ___ my homework when the lights suddenly went out.' },
          options: ['did', 'was doing', 'have done', 'had done'],
          correct: 1,
          short: {
            uz: 'Boshqa harakat bilan uzilgan davomli harakat — Past Continuous.',
            ru: 'Длительное действие, прерванное другим, — Past Continuous.',
          },
          full: {
            uz: '1) Uy vazifasi bajarilayotgan jarayon edi. 2) Shu jarayonni chiroq oʻchishi (Past Simple) toʻxtatdi. 3) Jarayon uchun was/were + V-ing: was doing.',
            ru: '1) Домашнее задание выполнялось как процесс. 2) Этот процесс прервало выключение света (Past Simple). 3) Для процесса was/were + V-ing: was doing.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-tense-05',
          text: { en: 'Water ___ at 100 degrees Celsius at sea level.' },
          options: ['boils', 'is boiling', 'boiled', 'has boiled'],
          correct: 0,
          short: {
            uz: 'Ilmiy fakt va umumiy haqiqatlar — Present Simple.',
            ru: 'Научные факты и общие истины — Present Simple.',
          },
          full: {
            uz: '1) Gap har doim toʻgʻri boʻlgan faktni bildiradi. 2) Umumiy haqiqatlar Present Simple bilan ifodalanadi: water boils. 3) "is boiling" faqat ayni paytdagi jarayon uchun.',
            ru: '1) Предложение выражает факт, верный всегда. 2) Общие истины передаются Present Simple: water boils. 3) "is boiling" — только для процесса в данный момент.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-tense-06',
          text: { en: 'This time next week, I ___ on a beach in Antalya.' },
          options: ['lie', 'will be lying', 'have lain', 'am lain'],
          correct: 1,
          short: {
            uz: 'Kelajakdagi aniq paytda davom etayotgan harakat — Future Continuous.',
            ru: 'Действие, которое будет длиться в определённый момент будущего, — Future Continuous.',
          },
          full: {
            uz: '1) "This time next week" — kelajakdagi aniq payt. 2) Oʻsha payt harakat davom etayotgan boʻladi. 3) will be + V-ing: will be lying.',
            ru: '1) "This time next week" — конкретный момент в будущем. 2) В этот момент действие будет в процессе. 3) will be + V-ing: will be lying.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-tense-07',
          text: { en: 'How long ___ for the bus? — For about twenty minutes.' },
          options: ['do you wait', 'are you waiting', 'have you been waiting', 'did you wait'],
          correct: 2,
          short: {
            uz: '"How long" + hozirgacha davom etayotgan jarayon — Present Perfect Continuous.',
            ru: '"How long" + процесс, длящийся до сих пор, — Present Perfect Continuous.',
          },
          full: {
            uz: '1) Kutish oʻtmishda boshlangan va hozir ham davom etmoqda. 2) Davomiylik soʻralmoqda: "How long". 3) have/has been + V-ing: have you been waiting.',
            ru: '1) Ожидание началось в прошлом и продолжается сейчас. 2) Спрашивают о продолжительности: "How long". 3) have/has been + V-ing: have you been waiting.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-tense-08',
          text: { en: 'Sorry, he ___ the report yet. Can you wait another hour?' },
          options: ["didn't finish", "hasn't finished", "doesn't finish", "hadn't finish"],
          correct: 1,
          short: {
            uz: '"yet" bilan inkor gapda Present Perfect ishlatiladi.',
            ru: 'С "yet" в отрицании используется Present Perfect.',
          },
          full: {
            uz: '1) "yet" — hozirgacha sodir boʻlmagan harakat haqida. 2) Natija hozir uchun muhim (hisobot hali tayyor emas). 3) has not + V3: hasn\'t finished. "hadn\'t finish" grammatik jihatdan notoʻgʻri.',
            ru: '1) "yet" — о действии, которое ещё не произошло к настоящему моменту. 2) Результат важен сейчас (отчёт не готов). 3) has not + V3: hasn\'t finished. "hadn\'t finish" грамматически неверно.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-tense-09',
          text: { en: 'By 2030, the city ___ a second metro line.' },
          options: ['builds', 'has built', 'will build', 'will have built'],
          correct: 3,
          short: {
            uz: '"By + kelajak sanasi" — shu sanagacha tugaydigan harakat: Future Perfect.',
            ru: '"By + дата в будущем" — действие, завершённое к этому моменту: Future Perfect.',
          },
          full: {
            uz: '1) "By 2030" — kelajakdagi muddat. 2) Qurilish shu muddatgacha tugagan boʻladi. 3) will have + V3: will have built.',
            ru: '1) "By 2030" — срок в будущем. 2) Строительство будет завершено к этому сроку. 3) will have + V3: will have built.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'gr-tense-10',
          text: { en: 'When I was a child, I ___ play football every weekend.' },
          options: ['used to', 'use to', 'was used to', 'am used to'],
          correct: 0,
          short: {
            uz: 'Oʻtmishdagi takroriy odat, hozir yoʻq — used to + V1.',
            ru: 'Привычка в прошлом, которой больше нет, — used to + V1.',
          },
          full: {
            uz: '1) Gap oʻtmishdagi odat haqida. 2) used to + feʼlning asosiy shakli: used to play. 3) "be used to" — "koʻnikkan boʻlmoq" maʼnosida, undan keyin V-ing keladi.',
            ru: '1) Речь о привычке в прошлом. 2) used to + начальная форма глагола: used to play. 3) "be used to" значит «привыкнуть к чему-то», после него идёт V-ing.',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'articles',
      title: { uz: 'Artikllar', ru: 'Артикли', en: 'Articles' },
      description: {
        uz: 'a, an, the va artiklsiz qoʻllash qoidalari',
        ru: 'Правила употребления a, an, the и нулевого артикля',
      },
      isPremium: false,
      questions: [
        {
          key: 'gr-art-01',
          text: { en: 'She is ___ honest person.' },
          options: ['a', 'an', 'the', '— (no article)'],
          correct: 1,
          short: {
            uz: '"honest" unli tovush bilan boshlanadi (h oʻqilmaydi), shuning uchun "an".',
            ru: '"honest" начинается с гласного звука (h не читается), поэтому "an".',
          },
          full: {
            uz: '1) a/an tanlash yozuvga emas, talaffuzga bogʻliq. 2) "honest" [ˈɒnɪst] — unli tovush bilan boshlanadi. 3) Demak: an honest person.',
            ru: '1) Выбор a/an зависит от произношения, а не от написания. 2) "honest" [ˈɒnɪst] начинается с гласного звука. 3) Значит: an honest person.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-02',
          text: { en: '___ Nile is the longest river in Africa.' },
          options: ['A', 'An', 'The', '— (no article)'],
          correct: 2,
          short: {
            uz: 'Daryo nomlari oldidan "the" qoʻyiladi.',
            ru: 'Перед названиями рек ставится "the".',
          },
          full: {
            uz: '1) Daryolar, dengizlar, okeanlar nomlari "the" bilan ishlatiladi: the Nile, the Amazon. 2) Koʻllar va togʻ choʻqqilari esa odatda artiklsiz: Lake Victoria, Everest.',
            ru: '1) Названия рек, морей и океанов употребляются с "the": the Nile, the Amazon. 2) А озёра и отдельные вершины обычно без артикля: Lake Victoria, Everest.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-03',
          text: { en: 'I usually have ___ breakfast at 7 a.m.' },
          options: ['a', 'the', 'an', '— (no article)'],
          correct: 3,
          short: {
            uz: 'Ovqatlanish nomlari (breakfast, lunch, dinner) odatda artiklsiz.',
            ru: 'Названия приёмов пищи (breakfast, lunch, dinner) обычно без артикля.',
          },
          full: {
            uz: '1) "have breakfast" — umumiy odat. 2) Ovqatlanish nomlari oldida artikl qoʻyilmaydi. 3) Sifat qoʻshilsa, artikl paydo boʻladi: a quick breakfast.',
            ru: '1) "have breakfast" — общая привычка. 2) Перед названиями приёмов пищи артикль не ставится. 3) Если есть прилагательное, артикль появляется: a quick breakfast.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-04',
          text: { en: 'My brother plays ___ guitar in a rock band.' },
          options: ['a', 'the', 'an', '— (no article)'],
          correct: 1,
          short: {
            uz: 'Musiqa asbobini chalish haqida gapirganda "the": play the guitar.',
            ru: 'Говоря об игре на музыкальном инструменте, используем "the": play the guitar.',
          },
          full: {
            uz: '1) "play + musiqa asbobi" iborasida "the" ishlatiladi: play the piano, play the guitar. 2) Sport oʻyinlari esa artiklsiz: play football.',
            ru: '1) В выражении "play + инструмент" используется "the": play the piano, play the guitar. 2) А спортивные игры — без артикля: play football.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-05',
          text: { en: 'Could you pass me ___ salt, please?' },
          options: ['a', 'an', 'the', '— (no article)'],
          correct: 2,
          short: {
            uz: 'Ikkala suhbatdoshga maʼlum boʻlgan aniq narsa — "the".',
            ru: 'Конкретный предмет, известный обоим собеседникам, — "the".',
          },
          full: {
            uz: '1) Gap stoldagi aniq tuzdon haqida. 2) Ikkala odam ham qaysi tuz haqida gap ketayotganini biladi. 3) Shuning uchun aniq artikl: the salt.',
            ru: '1) Речь о конкретной солонке на столе. 2) Оба собеседника понимают, о какой соли идёт речь. 3) Поэтому определённый артикль: the salt.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-06',
          text: { en: '___ unemployment rate rose sharply in 2020.' },
          options: ['The', 'A', 'An', '— (no article)'],
          correct: 0,
          short: {
            uz: '"rate" aniq koʻrsatkichni bildiradi — "the".',
            ru: '"rate" обозначает конкретный показатель — "the".',
          },
          full: {
            uz: '1) "unemployment" bu yerda "rate" soʻzini aniqlaydi. 2) Gap bitta aniq koʻrsatkich haqida: the unemployment rate. 3) IELTS Task 1 da grafiklarni tasvirlashda bu ibora juda koʻp uchraydi.',
            ru: '1) "unemployment" здесь определяет слово "rate". 2) Речь об одном конкретном показателе: the unemployment rate. 3) В IELTS Task 1 это выражение часто встречается при описании графиков.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-art-07',
          text: { en: 'She wants to become ___ engineer after graduating.' },
          options: ['a', 'an', 'the', '— (no article)'],
          correct: 1,
          short: {
            uz: 'Kasb nomi oldida noaniq artikl; "engineer" unli tovush bilan boshlanadi — "an".',
            ru: 'Перед профессией — неопределённый артикль; "engineer" начинается с гласного — "an".',
          },
          full: {
            uz: '1) Ingliz tilida kasb oldida a/an qoʻyiladi: she is a doctor. 2) "engineer" [ˌendʒɪˈnɪə] unli tovush bilan boshlanadi. 3) Demak: an engineer.',
            ru: '1) В английском перед профессией ставится a/an: she is a doctor. 2) "engineer" [ˌendʒɪˈnɪə] начинается с гласного звука. 3) Значит: an engineer.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-08',
          text: { en: '___ life is full of surprises.' },
          options: ['The', 'A', 'An', '— (no article)'],
          correct: 3,
          short: {
            uz: 'Umumiy maʼnodagi mavhum otlar artiklsiz ishlatiladi.',
            ru: 'Абстрактные существительные в общем значении употребляются без артикля.',
          },
          full: {
            uz: '1) Gap umuman hayot haqida, aniq birovning hayoti haqida emas. 2) Umumiy maʼnodagi mavhum ot — artiklsiz: life, love, nature. 3) Aniqlashtirilsa, "the" kerak: the life of a student.',
            ru: '1) Речь о жизни вообще, а не о чьей-то конкретной жизни. 2) Абстрактное существительное в общем смысле — без артикля: life, love, nature. 3) При уточнении нужен "the": the life of a student.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-art-09',
          text: { en: 'It was ___ best day of my life.' },
          options: ['the', 'a', 'an', '— (no article)'],
          correct: 0,
          short: {
            uz: 'Sifatning orttirma darajasi oldidan "the".',
            ru: 'Перед превосходной степенью прилагательного — "the".',
          },
          full: {
            uz: '1) "best" — "good" soʻzining orttirma darajasi. 2) Orttirma daraja yagona narsani bildiradi, shuning uchun "the": the best, the tallest, the most important.',
            ru: '1) "best" — превосходная степень от "good". 2) Превосходная степень указывает на единственный предмет, поэтому "the": the best, the tallest, the most important.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-art-10',
          text: { en: 'There is ___ university near my house.' },
          options: ['an', 'a', 'the', '— (no article)'],
          correct: 1,
          short: {
            uz: '"university" [juː] — undosh tovush bilan boshlanadi, shuning uchun "a".',
            ru: '"university" [juː] начинается с согласного звука, поэтому "a".',
          },
          full: {
            uz: '1) Harf unli (u) boʻlsa ham, talaffuz [ˌjuːnɪˈvɜːsəti] — "y" undosh tovushi bilan. 2) Shuning uchun "a university", "a European country". 3) "There is" yangi narsani kiritadi — noaniq artikl.',
            ru: '1) Хотя буква гласная (u), произношение [ˌjuːnɪˈvɜːsəti] начинается с согласного звука [j]. 2) Поэтому "a university", "a European country". 3) "There is" вводит новый предмет — неопределённый артикль.',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'conditionals',
      title: { uz: 'Shart gaplar', ru: 'Условные предложения', en: 'Conditionals' },
      description: {
        uz: 'Zero, First, Second, Third va aralash shart gaplar',
        ru: 'Нулевой, первый, второй, третий и смешанный типы условных предложений',
      },
      isPremium: true,
      questions: [
        {
          key: 'gr-cond-01',
          text: { en: 'If you heat ice, it ___.' },
          options: ['melts', 'melted', 'would melt', 'had melted'],
          correct: 0,
          short: {
            uz: 'Har doim toʻgʻri boʻlgan natija — Zero Conditional: if + Present, Present.',
            ru: 'Результат, верный всегда, — Zero Conditional: if + Present, Present.',
          },
          full: {
            uz: '1) Gap tabiat qonuni haqida: muz isitilsa, har doim eriydi. 2) Zero Conditional ikkala qismida Present Simple: If you heat ice, it melts.',
            ru: '1) Речь о законе природы: при нагреве лёд всегда тает. 2) В Zero Conditional в обеих частях Present Simple: If you heat ice, it melts.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-cond-02',
          text: { en: 'If it rains tomorrow, we ___ at home.' },
          options: ['stay', 'will stay', 'would stay', 'stayed'],
          correct: 1,
          short: {
            uz: 'Kelajakdagi real shart — First Conditional: if + Present, will + V1.',
            ru: 'Реальное условие в будущем — First Conditional: if + Present, will + V1.',
          },
          full: {
            uz: '1) Ertaga yomgʻir yogʻishi mumkin — real ehtimol. 2) "if" qismida Present Simple (rains), natijada will + V1: will stay.',
            ru: '1) Завтра вполне может пойти дождь — реальная возможность. 2) В части с "if" Present Simple (rains), в результате will + V1: will stay.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-cond-03',
          text: { en: 'If I ___ rich, I would travel around the world.' },
          options: ['am', 'will be', 'were', 'had been'],
          correct: 2,
          short: {
            uz: 'Hozirgi noreal holat — Second Conditional: if + Past Simple, would + V1.',
            ru: 'Нереальная ситуация в настоящем — Second Conditional: if + Past Simple, would + V1.',
          },
          full: {
            uz: '1) Gapiruvchi hozir boy emas — xayoliy holat. 2) "if" qismida Past Simple, "be" uchun barcha shaxslarda koʻpincha "were". 3) Natija: would travel.',
            ru: '1) Говорящий сейчас не богат — воображаемая ситуация. 2) В части с "if" Past Simple, для "be" во всех лицах обычно "were". 3) Результат: would travel.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-cond-04',
          text: { en: 'If she had studied harder, she ___ the exam.' },
          options: ['would pass', 'will pass', 'would have passed', 'passed'],
          correct: 2,
          short: {
            uz: 'Oʻtmishdagi noreal shart — Third Conditional: if + Past Perfect, would have + V3.',
            ru: 'Нереальное условие в прошлом — Third Conditional: if + Past Perfect, would have + V3.',
          },
          full: {
            uz: '1) Imtihon oʻtmishda boʻlgan va natijani oʻzgartirib boʻlmaydi. 2) "if" qismida Past Perfect (had studied). 3) Natijada would have + V3: would have passed.',
            ru: '1) Экзамен был в прошлом, результат уже не изменить. 2) В части с "if" Past Perfect (had studied). 3) В результате would have + V3: would have passed.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-cond-05',
          text: { en: 'Unless you ___, you will miss the train.' },
          options: ['hurry', "don't hurry", 'will hurry', 'hurried'],
          correct: 0,
          short: {
            uz: '"Unless" = "if … not", shuning uchun undan keyin inkor kerak emas.',
            ru: '"Unless" = "if … not", поэтому после него отрицание не нужно.',
          },
          full: {
            uz: '1) Unless you hurry = If you don\'t hurry. 2) "Unless" ichida inkor bor, ikkinchi inkor (don\'t) xato. 3) First Conditional: Present Simple — hurry.',
            ru: '1) Unless you hurry = If you don\'t hurry. 2) "Unless" уже содержит отрицание, второе (don\'t) будет ошибкой. 3) First Conditional: Present Simple — hurry.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-cond-06',
          text: { en: 'If I ___ you, I would accept the job offer.' },
          options: ['was', 'am', 'were', 'be'],
          correct: 2,
          short: {
            uz: 'Maslahat berishda "If I were you" — qatʼiy ibora.',
            ru: 'Для совета используется устойчивое "If I were you".',
          },
          full: {
            uz: '1) Gapiruvchi tinglovchi boʻla olmaydi — noreal holat (Second Conditional). 2) Rasmiy va imtihon uslubida "If I were you". 3) "If I was you" ogʻzaki nutqda uchraydi, lekin IELTS yozma ishida "were" afzal.',
            ru: '1) Говорящий не может быть собеседником — нереальная ситуация (Second Conditional). 2) В формальном и экзаменационном стиле — "If I were you". 3) "If I was you" встречается в разговорной речи, но в письменной части IELTS лучше "were".',
          },
          difficulty: 'EASY',
        },
        {
          key: 'gr-cond-07',
          text: { en: "If he hadn't missed the bus this morning, he ___ here now." },
          options: ['would be', 'would have been', 'will be', 'is'],
          correct: 0,
          short: {
            uz: 'Oʻtmishdagi shart va hozirgi natija — aralash shart gap: would + V1.',
            ru: 'Условие в прошлом, результат в настоящем — смешанный тип: would + V1.',
          },
          full: {
            uz: '1) Shart oʻtmishda: avtobusni oʻtkazib yuborgan (had not missed — Third). 2) Natija hozirgi payt haqida: "here now". 3) Hozirgi natija uchun would + V1: would be.',
            ru: '1) Условие в прошлом: опоздал на автобус (had not missed — как в Third). 2) Результат относится к настоящему: "here now". 3) Для результата в настоящем would + V1: would be.',
          },
          difficulty: 'HARD',
        },
        {
          key: 'gr-cond-08',
          text: { en: "I'll call you as soon as I ___ home." },
          options: ['will get', 'get', 'got', 'am getting'],
          correct: 1,
          short: {
            uz: 'Vaqt bogʻlovchilaridan keyin (as soon as, when) kelajak maʼnosida Present Simple.',
            ru: 'После союзов времени (as soon as, when) для будущего — Present Simple.',
          },
          full: {
            uz: '1) "as soon as" — vaqt ergash gapi. 2) Bunday ergash gaplarda "will" ishlatilmaydi, kelajak Present Simple bilan beriladi: as soon as I get home. 3) Bosh gapda "will" qoladi: I\'ll call.',
            ru: '1) "as soon as" вводит придаточное времени. 2) В таких придаточных "will" не используется, будущее передаётся Present Simple: as soon as I get home. 3) В главной части "will" остаётся: I\'ll call.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-cond-09',
          text: { en: 'If they ___ earlier, they would have caught the flight.' },
          options: ['left', 'have left', 'would leave', 'had left'],
          correct: 3,
          short: {
            uz: 'Third Conditional: if qismida Past Perfect — had left.',
            ru: 'Third Conditional: в части с if — Past Perfect: had left.',
          },
          full: {
            uz: '1) Natija qismi "would have caught" — Third Conditional belgisi. 2) Demak, shart qismida Past Perfect: had + V3. 3) Javob: had left.',
            ru: '1) Результат "would have caught" указывает на Third Conditional. 2) Значит, в условии Past Perfect: had + V3. 3) Ответ: had left.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'gr-cond-10',
          text: {
            en: 'Provided that you ___ the form by Friday, your application will be accepted.',
          },
          options: ['will submit', 'submit', 'submitted', 'would submit'],
          correct: 1,
          short: {
            uz: '"Provided that" = "if"; real shartda Present Simple.',
            ru: '"Provided that" = "if"; в реальном условии — Present Simple.',
          },
          full: {
            uz: '1) "Provided that" — "agar … boʻlsa" maʼnosidagi rasmiy bogʻlovchi. 2) Natija "will be accepted" — First Conditional. 3) Shart qismida Present Simple: submit.',
            ru: '1) "Provided that" — формальный союз со значением «при условии, что». 2) Результат "will be accepted" — First Conditional. 3) В условии Present Simple: submit.',
          },
          difficulty: 'HARD',
        },
      ],
    },
  ],
};
