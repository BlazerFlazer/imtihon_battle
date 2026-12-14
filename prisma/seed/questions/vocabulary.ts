import type { SeedSubject } from '../types';

// All sentences are original and written for this project.
// Question text and options are English; explanations are in Uzbek and Russian.
export const vocabulary: SeedSubject = {
  slug: 'vocabulary',
  title: { uz: 'Leksika', ru: 'Лексика', en: 'Vocabulary' },
  icon: 'book-a',
  topics: [
    {
      slug: 'academic-synonyms',
      title: { uz: 'Akademik sinonimlar', ru: 'Академические синонимы', en: 'Academic synonyms' },
      description: {
        uz: 'IELTS matnlarida tez-tez uchraydigan soʻzlarning maʼnodoshlari',
        ru: 'Синонимы слов, которые часто встречаются в текстах IELTS',
      },
      isPremium: false,
      questions: [
        {
          key: 'voc-syn-01',
          text: {
            en: 'The number of tourists increased significantly. "Significantly" is closest in meaning to:',
          },
          options: ['considerably', 'slightly', 'rarely', 'gradually'],
          correct: 0,
          short: {
            uz: '"significantly" — sezilarli darajada, "considerably" ham shu maʼnoda.',
            ru: '"significantly" — значительно, "considerably" имеет то же значение.',
          },
          full: {
            uz: '1) significantly = considerably = substantially — "sezilarli darajada". 2) "slightly" — teskari maʼno (biroz). 3) "gradually" — tezlik haqida (asta-sekin), miqdor haqida emas.',
            ru: '1) significantly = considerably = substantially — «значительно». 2) "slightly" — противоположное (немного). 3) "gradually" описывает темп (постепенно), а не величину.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-02',
          text: { en: 'Students must obtain permission before using the lab. "Obtain" means:' },
          options: ['give', 'get', 'lose', 'hide'],
          correct: 1,
          short: {
            uz: '"obtain" — olmoq, qoʻlga kiritmoq (get).',
            ru: '"obtain" — получать (get).',
          },
          full: {
            uz: '1) "obtain" — "get" ning rasmiyroq sinonimi. 2) IELTS Writing da "get" oʻrniga "obtain", "acquire" ishlatish uslubni yaxshilaydi.',
            ru: '1) "obtain" — более формальный синоним "get". 2) В IELTS Writing замена "get" на "obtain" или "acquire" улучшает стиль.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-03',
          text: {
            en: 'The data indicate a steady rise in prices. "Indicate" is closest in meaning to:',
          },
          options: ['deny', 'hide', 'show', 'reduce'],
          correct: 2,
          short: {
            uz: '"indicate" — koʻrsatmoq (show).',
            ru: '"indicate" — указывать, показывать (show).',
          },
          full: {
            uz: '1) "indicate" — biror narsaga ishora qilmoq, koʻrsatmoq. 2) IELTS Task 1 da grafik maʼlumotlarini tasvirlashda keng qoʻllanadi: the chart indicates that…',
            ru: '1) "indicate" — указывать, показывать. 2) Широко используется в IELTS Task 1 при описании графиков: the chart indicates that…',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-04',
          text: {
            en: 'The school does not have sufficient funds for a new library. "Sufficient" means:',
          },
          options: ['excessive', 'scarce', 'sudden', 'enough'],
          correct: 3,
          short: {
            uz: '"sufficient" — yetarli (enough).',
            ru: '"sufficient" — достаточный (enough).',
          },
          full: {
            uz: '1) sufficient = enough = adequate. 2) "excessive" — haddan tashqari koʻp, "scarce" — kam, tanqis. 3) Inkor shakli: insufficient — yetarli emas.',
            ru: '1) sufficient = enough = adequate. 2) "excessive" — чрезмерный, "scarce" — дефицитный. 3) Отрицательная форма: insufficient — недостаточный.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-syn-05',
          text: {
            en: 'The government aims to reduce air pollution by 2030. "Reduce" is closest in meaning to:',
          },
          options: ['decrease', 'increase', 'measure', 'ignore'],
          correct: 0,
          short: {
            uz: '"reduce" — kamaytirmoq (decrease).',
            ru: '"reduce" — сокращать, уменьшать (decrease).',
          },
          full: {
            uz: '1) reduce = decrease = cut = lower. 2) Writing da bir soʻzni takrorlamaslik uchun sinonimlarni almashtirib ishlating: reduce emissions, cut costs.',
            ru: '1) reduce = decrease = cut = lower. 2) Чтобы не повторяться в Writing, чередуйте синонимы: reduce emissions, cut costs.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-06',
          text: { en: 'Choosing a university is a crucial decision. "Crucial" means:' },
          options: ['minor', 'very important', 'quick', 'wrong'],
          correct: 1,
          short: {
            uz: '"crucial" — hal qiluvchi, juda muhim.',
            ru: '"crucial" — решающий, очень важный.',
          },
          full: {
            uz: '1) crucial = vital = essential — juda muhim. 2) "minor" — ahamiyatsiz, teskari maʼno. 3) Writing da "very important" oʻrniga "crucial" yozish leksik baho uchun foydali.',
            ru: '1) crucial = vital = essential — очень важный. 2) "minor" — незначительный, противоположное. 3) Замена "very important" на "crucial" в Writing повышает оценку за лексику.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-07',
          text: { en: 'Approximately 40% of students live in dormitories. "Approximately" means:' },
          options: ['exactly', 'at least', 'roughly', 'no more than'],
          correct: 2,
          short: {
            uz: '"approximately" — taxminan (roughly).',
            ru: '"approximately" — приблизительно (roughly).',
          },
          full: {
            uz: '1) approximately = roughly = around = about. 2) "exactly" — aniq, teskari maʼno. 3) Task 1 da raqamlarni yaxlitlaganda juda foydali soʻz.',
            ru: '1) approximately = roughly = around = about. 2) "exactly" — точно, противоположное значение. 3) Очень полезно в Task 1 при округлении чисел.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-syn-08',
          text: {
            en: 'The company expanded rapidly in the early 2000s. "Expanded" is closest in meaning to:',
          },
          options: ['closed', 'grew', 'moved', 'fell'],
          correct: 1,
          short: {
            uz: '"expand" — kengaymoq, oʻsmoq (grow).',
            ru: '"expand" — расширяться, расти (grow).',
          },
          full: {
            uz: '1) expand — hajmi yoki faoliyati kattalashmoq. 2) Kompaniya haqida gap ketganda: grew larger, increased in size. 3) Teskari maʼno: shrink, contract.',
            ru: '1) expand — увеличиваться в размере или масштабе. 2) О компании: grew larger, increased in size. 3) Противоположное: shrink, contract.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-syn-09',
          text: { en: 'The project required a substantial amount of money. "Substantial" means:' },
          options: ['tiny', 'fixed', 'missing', 'large'],
          correct: 3,
          short: {
            uz: '"substantial" — katta, salmoqli (large).',
            ru: '"substantial" — значительный, крупный (large).',
          },
          full: {
            uz: '1) substantial = considerable = large. 2) "tiny" — juda kichik, teskari maʼno. 3) Odatda pul, miqdor yoki oʻzgarish bilan ishlatiladi: a substantial increase.',
            ru: '1) substantial = considerable = large. 2) "tiny" — крошечный, противоположное. 3) Обычно о деньгах, количестве или изменениях: a substantial increase.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-syn-10',
          text: {
            en: 'Demand grew faster than supply. Consequently, prices rose. "Consequently" means:',
          },
          options: ['As a result', 'However', 'Moreover', 'In contrast'],
          correct: 0,
          short: {
            uz: '"consequently" — natijada (as a result).',
            ru: '"consequently" — следовательно, в результате (as a result).',
          },
          full: {
            uz: '1) consequently = as a result = therefore — natijani bildiradi. 2) "However" va "In contrast" — qarama-qarshilik, "Moreover" — qoʻshimcha fikr.',
            ru: '1) consequently = as a result = therefore — вводит следствие. 2) "However" и "In contrast" — противопоставление, "Moreover" — добавление.',
          },
          difficulty: 'MEDIUM',
        },
      ],
    },
    {
      slug: 'collocations',
      title: { uz: 'Kollokatsiyalar', ru: 'Коллокации', en: 'Collocations' },
      description: {
        uz: 'Ingliz tilida birga ishlatiladigan turgʻun soʻz birikmalari',
        ru: 'Устойчивые сочетания слов в английском языке',
      },
      isPremium: false,
      questions: [
        {
          key: 'voc-col-01',
          text: { en: 'After a long discussion, the committee had to ___ a decision.' },
          options: ['do', 'make', 'create', 'build'],
          correct: 1,
          short: {
            uz: 'Toʻgʻri birikma: make a decision.',
            ru: 'Правильное сочетание: make a decision.',
          },
          full: {
            uz: '1) Ingliz tilida "qaror qabul qilmoq" — make a decision. 2) "do a decision" — xato birikma. 3) Shunga oʻxshash: make a choice, make a mistake.',
            ru: '1) «Принять решение» по-английски — make a decision. 2) "do a decision" — ошибочное сочетание. 3) Похожие: make a choice, make a mistake.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-col-02',
          text: { en: 'Scientists are planning to ___ research on sleep and memory.' },
          options: ['make', 'take', 'do', 'go'],
          correct: 2,
          short: {
            uz: 'Toʻgʻri birikma: do research (yoki conduct research).',
            ru: 'Правильно: do research (или conduct research).',
          },
          full: {
            uz: '1) "Tadqiqot olib bormoq" — do research, rasmiyroq: conduct / carry out research. 2) "make research" — oʻzbek va rus tilidan toʻgʻridan-toʻgʻri tarjima qilishdagi keng tarqalgan xato.',
            ru: '1) «Проводить исследование» — do research, формальнее: conduct / carry out research. 2) "make research" — частая ошибка из-за дословного перевода.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-col-03',
          text: { en: 'Flights were delayed because of ___ rain.' },
          options: ['heavy', 'strong', 'big', 'thick'],
          correct: 0,
          short: { uz: 'Kuchli yomgʻir — heavy rain.', ru: 'Сильный дождь — heavy rain.' },
          full: {
            uz: '1) Yomgʻir va qor uchun "heavy": heavy rain, heavy snow. 2) Shamol uchun esa "strong": strong wind. 3) "big rain" — notabiiy birikma.',
            ru: '1) С дождём и снегом используется "heavy": heavy rain, heavy snow. 2) А с ветром — "strong": strong wind. 3) "big rain" — неестественное сочетание.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-col-04',
          text: { en: 'Please ___ attention to the instructions on the screen.' },
          options: ['spend', 'make', 'pay', 'do'],
          correct: 2,
          short: {
            uz: 'Toʻgʻri birikma: pay attention to.',
            ru: 'Правильное сочетание: pay attention to.',
          },
          full: {
            uz: '1) "Diqqat qaratmoq" — pay attention to. 2) Shunga oʻxshash: pay a visit, pay a compliment. 3) "make attention" — xato.',
            ru: '1) «Обращать внимание» — pay attention to. 2) Похожие: pay a visit, pay a compliment. 3) "make attention" — ошибка.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-col-05',
          text: { en: 'Young entrepreneurs are often willing to ___ risks.' },
          options: ['take', 'make', 'do', 'get'],
          correct: 0,
          short: { uz: 'Toʻgʻri birikma: take risks.', ru: 'Правильное сочетание: take risks.' },
          full: {
            uz: '1) "Tavakkal qilmoq" — take a risk / take risks. 2) Boshqa variant: run a risk. 3) "make a risk" — xato birikma.',
            ru: '1) «Рисковать» — take a risk / take risks. 2) Ещё вариант: run a risk. 3) "make a risk" — ошибка.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-col-06',
          text: { en: 'Thanks to extra lessons, he has started to ___ progress in English.' },
          options: ['do', 'take', 'make', 'give'],
          correct: 2,
          short: {
            uz: 'Toʻgʻri birikma: make progress.',
            ru: 'Правильное сочетание: make progress.',
          },
          full: {
            uz: '1) "Muvaffaqiyatga erishmoq, oʻsmoq" — make progress. 2) "progress" sanalmaydigan ot: a progress emas, faqat progress.',
            ru: '1) «Делать успехи» — make progress. 2) "progress" — неисчисляемое: не a progress, а просто progress.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-col-07',
          text: { en: 'The graph shows a ___ increase in sales between May and June.' },
          options: ['tall', 'sharp', 'long', 'deep'],
          correct: 1,
          short: { uz: 'Keskin oʻsish — a sharp increase.', ru: 'Резкий рост — a sharp increase.' },
          full: {
            uz: '1) Task 1 uchun muhim birikmalar: a sharp / dramatic / steep increase (keskin). 2) Sekin oʻzgarish: a slight / gradual increase. 3) "tall increase" — xato.',
            ru: '1) Важные для Task 1 сочетания: a sharp / dramatic / steep increase (резкий рост). 2) Медленное изменение: a slight / gradual increase. 3) "tall increase" — ошибка.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-col-08',
          text: { en: 'After weeks of talks, the two sides finally ___ an agreement.' },
          options: ['arrived', 'reached', 'got', 'took'],
          correct: 1,
          short: {
            uz: 'Toʻgʻri birikma: reach an agreement.',
            ru: 'Правильное сочетание: reach an agreement.',
          },
          full: {
            uz: '1) "Kelishuvga erishmoq" — reach an agreement (yoki come to an agreement). 2) "arrive" dan keyin "at" kerak: arrive at an agreement. 3) "took an agreement" — xato.',
            ru: '1) «Достичь соглашения» — reach an agreement (или come to an agreement). 2) После "arrive" нужен "at": arrive at an agreement. 3) "took an agreement" — ошибка.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-col-09',
          text: { en: 'People who ___ a crime should face a fair trial.' },
          options: ['make', 'do', 'commit', 'perform'],
          correct: 2,
          short: {
            uz: 'Toʻgʻri birikma: commit a crime.',
            ru: 'Правильное сочетание: commit a crime.',
          },
          full: {
            uz: '1) "Jinoyat sodir etmoq" — commit a crime. 2) Shunga oʻxshash: commit an offence, commit fraud. 3) Bu birikma IELTS Writing dagi jinoyat mavzusida koʻp kerak boʻladi.',
            ru: '1) «Совершить преступление» — commit a crime. 2) Похожие: commit an offence, commit fraud. 3) Часто нужно в IELTS Writing на тему преступности.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-col-10',
          text: { en: 'I worked all night to meet the ___ for my essay.' },
          options: ['deadline', 'ending', 'finish', 'closure'],
          correct: 0,
          short: {
            uz: 'Toʻgʻri birikma: meet a deadline.',
            ru: 'Правильное сочетание: meet a deadline.',
          },
          full: {
            uz: '1) "Muddatga ulgurmoq" — meet a deadline. 2) Teskari: miss a deadline — muddatni oʻtkazib yubormoq.',
            ru: '1) «Уложиться в срок» — meet a deadline. 2) Противоположное: miss a deadline — пропустить срок.',
          },
          difficulty: 'EASY',
        },
      ],
    },
    {
      slug: 'linking-words',
      title: { uz: 'Bogʻlovchi soʻzlar', ru: 'Слова-связки', en: 'Linking words' },
      description: {
        uz: 'Writing uchun qarama-qarshilik, sabab, natija va misol bogʻlovchilari',
        ru: 'Связки для Writing: противопоставление, причина, следствие и примеры',
      },
      isPremium: true,
      questions: [
        {
          key: 'voc-link-01',
          text: { en: 'The plan was very expensive. ___, the council approved it.' },
          options: ['However', 'Therefore', 'Because', 'Moreover'],
          correct: 0,
          short: {
            uz: 'Kutilmagan natija, qarama-qarshilik — However.',
            ru: 'Неожиданный результат, противопоставление — However.',
          },
          full: {
            uz: '1) Qimmat reja odatda rad etiladi, lekin u qabul qilindi — qarama-qarshilik. 2) Gap boshida, vergul bilan: However, … 3) "Therefore" natijani bildiradi, maʼno teskari boʻlib qoladi.',
            ru: '1) Дорогой план обычно отклоняют, а его приняли — противопоставление. 2) В начале предложения с запятой: However, … 3) "Therefore" вводит следствие и исказит смысл.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-link-02',
          text: { en: 'She revised every evening; ___, she passed with a high score.' },
          options: ['however', 'as a result', 'although', 'despite'],
          correct: 1,
          short: { uz: 'Sabab → natija: as a result.', ru: 'Причина → следствие: as a result.' },
          full: {
            uz: '1) Har kuni takrorlash — sabab, yuqori ball — natija. 2) "as a result", "therefore", "consequently" natijani bildiradi. 3) "although" va "despite" — qarama-qarshilik uchun.',
            ru: '1) Ежедневное повторение — причина, высокий балл — следствие. 2) Следствие вводят "as a result", "therefore", "consequently". 3) "although" и "despite" — для противопоставления.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-link-03',
          text: { en: '___ the heavy rain, the match continued.' },
          options: ['Although', 'However', 'Because', 'Despite'],
          correct: 3,
          short: {
            uz: '"Despite" dan keyin ot keladi: despite the rain.',
            ru: 'После "despite" идёт существительное: despite the rain.',
          },
          full: {
            uz: '1) Gapda ot birikmasi bor: "the heavy rain" (feʼl yoʻq). 2) Ot oldidan "despite" / "in spite of". 3) "Although" dan keyin toʻliq gap kerak: Although it rained heavily, …',
            ru: '1) Дальше идёт существительное: "the heavy rain" (без глагола). 2) Перед существительным — "despite" / "in spite of". 3) После "Although" нужно полное предложение: Although it rained heavily, …',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-link-04',
          text: { en: '___ it was late, he kept working on his essay.' },
          options: ['Despite', 'Although', 'However', 'Due to'],
          correct: 1,
          short: {
            uz: 'Toʻliq gap oldidan qarama-qarshilik — Although.',
            ru: 'Перед полным предложением для уступки — Although.',
          },
          full: {
            uz: '1) "it was late" — egasi va kesimi bor toʻliq gap. 2) Toʻliq gap oldidan "although" / "even though". 3) "Despite" va "due to" dan keyin ot yoki V-ing keladi.',
            ru: '1) "it was late" — полное предложение с подлежащим и сказуемым. 2) Перед ним — "although" / "even though". 3) После "despite" и "due to" идёт существительное или V-ing.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-link-05',
          text: { en: 'Cars pollute the air. ___, they cause serious traffic jams.' },
          options: ['However', 'Instead', 'Moreover', 'Otherwise'],
          correct: 2,
          short: { uz: 'Qoʻshimcha dalil — Moreover.', ru: 'Дополнительный аргумент — Moreover.' },
          full: {
            uz: '1) Ikkala gap ham avtomobillarning salbiy tomonlari haqida. 2) Yangi dalil qoʻshilmoqda: Moreover / Furthermore / In addition. 3) "However" qarama-qarshilik uchun, bu yerda mos emas.',
            ru: '1) Оба предложения о минусах автомобилей. 2) Добавляется ещё один аргумент: Moreover / Furthermore / In addition. 3) "However" — для противопоставления, здесь не подходит.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-link-06',
          text: { en: 'Many people prefer living in cities, ___ others enjoy rural life.' },
          options: ['whereas', 'because', 'therefore', 'so that'],
          correct: 0,
          short: {
            uz: 'Ikki guruhni solishtirish — whereas.',
            ru: 'Сравнение двух групп — whereas.',
          },
          full: {
            uz: '1) Gap ikki xil fikrni solishtiradi: shahar va qishloq. 2) "whereas" / "while" — ikki faktni qarama-qarshi qoʻyish uchun. 3) Task 1 da maʼlumotlarni solishtirishda juda foydali.',
            ru: '1) Предложение сравнивает две позиции: город и сельская жизнь. 2) "whereas" / "while" — для сопоставления двух фактов. 3) Очень полезно в Task 1 при сравнении данных.',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-link-07',
          text: { en: 'All flights were cancelled ___ the storm.' },
          options: ['although', 'due to', 'despite', 'whereas'],
          correct: 1,
          short: { uz: 'Sabab + ot — due to.', ru: 'Причина + существительное — due to.' },
          full: {
            uz: '1) Boʻron — reyslar bekor qilinishining sababi. 2) Ot oldidan sabab: due to / because of / owing to. 3) "despite" qarama-qarshilik uchun.',
            ru: '1) Шторм — причина отмены рейсов. 2) Причина перед существительным: due to / because of / owing to. 3) "despite" — для уступки.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-link-08',
          text: { en: 'Young people should save money ___ they can buy a home later.' },
          options: ['although', 'unless', 'so that', 'whereas'],
          correct: 2,
          short: { uz: 'Maqsad — so that.', ru: 'Цель — so that.' },
          full: {
            uz: '1) Pul yigʻish — uy sotib olish uchun, yaʼni maqsad. 2) Maqsad ergash gapi: so that + ega + can/could. 3) "unless" — "agar … boʻlmasa" maʼnosida.',
            ru: '1) Копить деньги нужно, чтобы купить жильё, — это цель. 2) Придаточное цели: so that + подлежащее + can/could. 3) "unless" значит «если не».',
          },
          difficulty: 'MEDIUM',
        },
        {
          key: 'voc-link-09',
          text: {
            en: '___, technology brings both benefits and drawbacks, and its effects depend on how we use it.',
          },
          options: ['For instance', 'Similarly', 'In contrast', 'In conclusion'],
          correct: 3,
          short: {
            uz: 'Inshoni yakunlovchi xulosa — In conclusion.',
            ru: 'Итоговый вывод эссе — In conclusion.',
          },
          full: {
            uz: '1) Gap butun mavzuni umumlashtiradi — bu xulosa. 2) Xulosa uchun: In conclusion / To sum up / Overall. 3) "For instance" misol keltirish uchun.',
            ru: '1) Предложение обобщает всю тему — это вывод. 2) Для вывода: In conclusion / To sum up / Overall. 3) "For instance" — для примера.',
          },
          difficulty: 'EASY',
        },
        {
          key: 'voc-link-10',
          text: { en: 'Some foods are very high in sugar, ___ sweets and fizzy drinks.' },
          options: ['such as', 'so as', 'as such', 'such that'],
          correct: 0,
          short: { uz: 'Misol keltirish — such as.', ru: 'Приведение примеров — such as.' },
          full: {
            uz: '1) Gapdan keyin misollar keladi: sweets, fizzy drinks. 2) Ot oldidan misol: such as / like. 3) "so as" maqsadni bildiradi (so as to + V1), "as such" — "shunday sifatda".',
            ru: '1) Далее идут примеры: sweets, fizzy drinks. 2) Пример перед существительным: such as / like. 3) "so as" выражает цель (so as to + V1), "as such" — «как таковой».',
          },
          difficulty: 'HARD',
        },
      ],
    },
  ],
};
