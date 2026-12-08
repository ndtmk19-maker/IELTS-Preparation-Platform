import type { Bi } from '../lib/types'

export type GEx = {
  kind: 'mcq' | 'gap' | 'correct' | 'identify' | 'transform' | 'order'
  prompt: string
  options?: string[]
  answer: string[]
  explain: Bi
  level: 1 | 2 | 3
}

export type GLesson = {
  id: string
  title: string
  level: 'Foundation' | 'Intermediate' | 'Advanced'
  objectives: string[]
  en: string
  ar: string
  formula: string
  simple: string[] // [[ ]] marks the target structure
  academic: string[]
  mistakes: { wrong: string; right: string; en: string; ar: string }[]
  exercises: GEx[]
}

const mcq = (prompt: string, options: string[], answer: string, en: string, ar: string, level: 1 | 2 | 3 = 1): GEx => ({ kind: 'mcq', prompt, options, answer: [answer], explain: { en, ar }, level })
const gap = (prompt: string, answer: string[], en: string, ar: string, level: 1 | 2 | 3 = 1): GEx => ({ kind: 'gap', prompt, answer, explain: { en, ar }, level })
const fix = (prompt: string, answer: string[], en: string, ar: string, level: 1 | 2 | 3 = 2): GEx => ({ kind: 'correct', prompt, answer, explain: { en, ar }, level })
const idf = (prompt: string, options: string[], answer: string, en: string, ar: string, level: 1 | 2 | 3 = 2): GEx => ({ kind: 'identify', prompt, options, answer: [answer], explain: { en, ar }, level })
const tr = (prompt: string, answer: string[], en: string, ar: string, level: 1 | 2 | 3 = 3): GEx => ({ kind: 'transform', prompt, answer, explain: { en, ar }, level })
const ord = (chunks: string[], answer: string, en: string, ar: string, level: 1 | 2 | 3 = 2): GEx => ({ kind: 'order', prompt: 'Put the words in the correct order.', options: chunks, answer: [answer], explain: { en, ar }, level })

export const GRAMMAR: GLesson[] = [
  {
    id: 'g-present-tenses', title: 'Present simple and present continuous', level: 'Foundation',
    objectives: ['Describe facts and habits with the present simple', 'Describe temporary situations and trends with the present continuous'],
    en: 'Use the present simple for facts, habits and general truths (Water boils at 100°C). Use the present continuous for actions happening now, temporary situations and changing trends (More people are working from home). In IELTS Writing Task 2, general statements usually need the present simple; in Speaking, use the continuous to talk about current projects.',
    ar: 'نستخدم المضارع البسيط للحقائق والعادات والأمور العامة (الماء يغلي عند 100 درجة). ونستخدم المضارع المستمر لما يحدث الآن، وللمواقف المؤقتة، وللاتجاهات المتغيرة (المزيد من الناس يعملون من المنزل). في مقالة الكتابة الثانية تحتاج غالباً المضارع البسيط للتعميمات، وفي المحادثة استخدم المستمر للحديث عن مشاريعك الحالية. تذكّر إضافة s مع he/she/it في المضارع البسيط.',
    formula: 'Present simple: subject + V(s) · Present continuous: subject + am/is/are + V-ing',
    simple: ['She [[works]] in a bank.', 'I [[am studying]] for IELTS at the moment.'],
    academic: ['Urbanisation [[places]] pressure on public services.', 'The number of remote workers [[is rising]] steadily.'],
    mistakes: [
      { wrong: 'He work in a hospital.', right: 'He works in a hospital.', en: 'Third person singular needs -s.', ar: 'مع he/she/it يجب إضافة s للفعل في المضارع البسيط.' },
      { wrong: 'I am knowing the answer.', right: 'I know the answer.', en: 'Stative verbs (know, believe, own) are not normally used in the continuous.', ar: 'أفعال الحالة مثل know وbelieve لا تُستخدم عادةً بصيغة المستمر.' },
    ],
    exercises: [
      mcq('Many governments ______ more money on renewable energy these days.', ['spend', 'are spending', 'spends'], 'are spending', '"These days" signals a current trend → present continuous.', 'عبارة these days تدل على اتجاه حالي، لذا نستخدم المضارع المستمر.'),
      gap('The sun ______ (rise) in the east.', ['rises'], 'A general truth → present simple with -s.', 'حقيقة عامة ← مضارع بسيط مع إضافة s.'),
      fix('Technology change the way people communicate.', ['Technology changes the way people communicate.', 'Technology is changing the way people communicate.'], '"Technology" is singular → changes (or is changing for a trend).', 'كلمة Technology مفردة، لذا نقول changes (أو is changing للتعبير عن اتجاه).'),
      idf('She is owning two cars and a motorbike.', ['She', 'is owning', 'two cars', 'and a motorbike'], 'is owning', '"Own" is stative → She owns.', 'الفعل own فعل حالة، فالصحيح She owns.'),
      ord(['are', 'online', 'more', 'shopping', 'people'], 'more people are shopping online', 'Subject (more people) + are + V-ing.', 'الفاعل ثم are ثم الفعل مع ing.'),
    ],
  },
  {
    id: 'g-past-tenses', title: 'Past simple and present perfect', level: 'Foundation',
    objectives: ['Choose between finished past time and time up to now', 'Use correct tenses in Writing Task 1 for past data'],
    en: 'Use the past simple for finished actions at a specific past time (In 2010, sales fell). Use the present perfect for experiences and for situations continuing up to now, often with since, for, already, yet or recently (Sales have doubled since 2010). In Task 1, if all dates are in the past, use the past simple.',
    ar: 'نستخدم الماضي البسيط لحدث انتهى في وقت محدد في الماضي (في 2010 انخفضت المبيعات). ونستخدم المضارع التام للتجارب وللمواقف المستمرة حتى الآن، غالباً مع since وfor وalready وyet وrecently (تضاعفت المبيعات منذ 2010). في مهمة الكتابة الأولى إذا كانت كل السنوات في الماضي فاستخدم الماضي البسيط. لا تستخدم المضارع التام مع تاريخ محدد مثل in 2010.',
    formula: 'Past simple: V2 (worked, went) · Present perfect: have/has + V3 (worked, gone)',
    simple: ['I [[visited]] London last year.', 'I [[have visited]] London three times.'],
    academic: ['Coal consumption [[fell]] sharply between 2005 and 2025.', 'Life expectancy [[has increased]] in most countries since 1950.'],
    mistakes: [
      { wrong: 'I have finished school in 2019.', right: 'I finished school in 2019.', en: 'A specific past time requires the past simple.', ar: 'الوقت المحدد في الماضي يتطلب الماضي البسيط وليس المضارع التام.' },
      { wrong: 'The number rised to 40%.', right: 'The number rose to 40%.', en: 'Rise is irregular: rise – rose – risen.', ar: 'الفعل rise شاذ: rise – rose – risen.' },
    ],
    exercises: [
      mcq('Unemployment ______ to 8% in 2012.', ['has risen', 'rose', 'rises'], 'rose', 'A specific past year → past simple.', 'سنة محددة في الماضي ← ماضٍ بسيط.'),
      gap('She ______ (live) here since 2015.', ['has lived', 'has been living'], '"Since" + continuing situation → present perfect.', 'since مع موقف مستمر ← مضارع تام.'),
      fix('Sales have fallen in 2020.', ['Sales fell in 2020.'], 'With "in 2020" use the past simple.', 'مع in 2020 نستخدم الماضي البسيط.'),
      idf('The price of oil rised sharply in 2008.', ['The price of oil', 'rised', 'sharply', 'in 2008'], 'rised', 'Irregular verb: rose.', 'فعل شاذ: الصحيح rose.'),
      tr('I started learning English five years ago. (for)', ['I have been learning English for five years.', 'I have learned English for five years.', 'I have learnt English for five years.'], 'Started … ago → have been V-ing for + period.', 'بدأتُ … منذ ← have been + ing مع for والمدة.'),
    ],
  },
  {
    id: 'g-sva', title: 'Subject–verb agreement', level: 'Foundation',
    objectives: ['Match verbs to singular and plural subjects', 'Handle long subjects and uncountable nouns'],
    en: 'The verb must agree with the head noun of the subject, not with the nearest noun. "The number of students is rising" (number = singular), but "A number of students are absent" (= many students). Uncountable nouns (information, research, advice) take singular verbs. "Everyone", "each" and "every" are singular.',
    ar: 'يجب أن يتوافق الفعل مع الاسم الرئيسي في الفاعل، لا مع أقرب اسم إليه. نقول The number of students is rising لأن number مفردة، لكن A number of students are absent لأنها تعني «عدد كبير من الطلاب». الأسماء غير المعدودة مثل information وresearch وadvice تأخذ فعلاً مفرداً. وكلمات everyone وeach وevery مفردة دائماً. هذا من أكثر أخطاء المتعلمين العرب شيوعاً.',
    formula: 'Singular head noun → is / has / -s · Plural head noun → are / have / base verb',
    simple: ['My brother [[lives]] in Dubai.', 'Everyone [[needs]] a break.'],
    academic: ['The number of international students [[has grown]].', 'Research into renewable energy [[shows]] promising results.'],
    mistakes: [
      { wrong: 'The number of cars are increasing.', right: 'The number of cars is increasing.', en: 'The head noun is "number" (singular).', ar: 'الاسم الرئيسي هو number وهو مفرد.' },
      { wrong: 'People is worried.', right: 'People are worried.', en: '"People" is plural.', ar: 'كلمة people جمع.' },
    ],
    exercises: [
      mcq('The quality of the schools ______ improved.', ['have', 'has', 'are'], 'has', 'Head noun "quality" is singular.', 'الاسم الرئيسي quality مفرد.'),
      gap('Each of the students ______ (have) a laptop.', ['has'], '"Each" is singular.', 'كلمة each مفردة.'),
      fix('The information are very useful.', ['The information is very useful.'], '"Information" is uncountable → is.', 'information غير معدودة ← is.'),
      idf('The percentage of people who cycle to work have doubled.', ['The percentage of people', 'who cycle to work', 'have', 'doubled'], 'have', 'Head noun "percentage" → has.', 'الاسم الرئيسي percentage ← has.'),
      mcq('A number of experts ______ concerned about the policy.', ['is', 'are', 'was'], 'are', '"A number of" = many → plural.', 'a number of تعني «العديد من» ← فعل جمع.', 2),
    ],
  },
  {
    id: 'g-articles', title: 'Articles: a, an, the and zero article', level: 'Foundation',
    objectives: ['Use a/an for first mention and singular countable nouns', 'Use the for specific/known things and zero article for general plurals/uncountables'],
    en: 'Use a/an with singular countable nouns mentioned for the first time or in general (a university). Use the when the listener knows which one (the government, the chart, the Internet) and with superlatives (the highest). Use no article for general plural or uncountable nouns (Children need education). Arabic "al-" is used more widely than English "the", so learners often overuse it.',
    ar: 'نستخدم a/an مع الاسم المفرد المعدود عند ذكره لأول مرة أو بشكل عام. ونستخدم the عندما يعرف السامع الشيء المقصود (the government، the chart) ومع صيغة التفضيل (the highest). ولا نستخدم أداة مع الجمع أو غير المعدود عند التعميم (Children need education). في العربية تُستخدم «ال» أكثر بكثير من the، لذلك يميل المتعلم العربي إلى الإكثار منها، مثل قول The education is important والصحيح Education is important.',
    formula: 'a/an + singular countable (new/general) · the + specific/unique/superlative · Ø + general plural/uncountable',
    simple: ['I saw [[a]] film. [[The]] film was excellent.', '[[Ø]] Dogs are loyal animals.'],
    academic: ['[[The]] chart illustrates changes in [[Ø]] energy use.', 'Renewables became [[the]] largest source of electricity.'],
    mistakes: [
      { wrong: 'The education is important for the society.', right: 'Education is important for society.', en: 'General uncountable nouns take no article.', ar: 'الأسماء غير المعدودة عند التعميم لا تأخذ أداة تعريف.' },
      { wrong: 'She is engineer.', right: 'She is an engineer.', en: 'Singular countable jobs need a/an.', ar: 'المهن المفردة تحتاج a/an.' },
    ],
    exercises: [
      mcq('______ pollution is a serious problem in many cities.', ['The', 'A', 'No article'], 'No article', 'General uncountable noun → no article.', 'اسم غير معدود بمعنى عام ← بدون أداة.'),
      gap('London has ______ highest number of cyclists in the UK.', ['the'], 'Superlative → the.', 'صيغة التفضيل ← the.'),
      fix('My father is doctor.', ['My father is a doctor.'], 'Job + singular countable → a.', 'المهنة اسم مفرد معدود ← a.'),
      idf('The technology has changed the way we learn.', ['The technology', 'has changed', 'the way', 'we learn'], 'The technology', 'Technology in general → no article.', 'التكنولوجيا بشكل عام ← بدون the.'),
      gap('It takes ______ hour to get there.', ['an'], '"Hour" starts with a vowel sound → an.', 'كلمة hour تبدأ بصوت متحرك ← an.', 2),
    ],
  },
  {
    id: 'g-prepositions', title: 'Prepositions of time, place and data', level: 'Foundation',
    objectives: ['Use in/on/at for time and place', 'Use to/by/at/of correctly when describing data'],
    en: 'Time: at 6 pm, on Monday, in July / in 2020. Place: at the station, on the table, in the city. For data: "rose to 40%" (final level), "rose by 10%" (amount of change), "peaked at 50%", "a rise of 10%" (noun + of). Many prepositions follow verbs and adjectives and must be learnt as chunks: depend on, interested in, responsible for.',
    ar: 'للوقت: at مع الساعة، وon مع الأيام والتواريخ، وin مع الشهور والسنوات. للمكان: at لنقطة محددة، وon للسطح، وin للداخل أو المدينة. لوصف البيانات: rose to 40% تعني وصل إلى 40% (المستوى النهائي)، وrose by 10% تعني زاد بمقدار 10%، وpeaked at تعني بلغ الذروة عند، وa rise of 10% مع الاسم. كثير من حروف الجر تأتي بعد أفعال وصفات محددة ويجب حفظها كوحدة واحدة: depend on، interested in.',
    formula: 'rise/fall TO (level) · BY (amount) · peak AT · a rise OF',
    simple: ['The class starts [[at]] nine [[on]] Monday.', 'I was born [[in]] 2003.'],
    academic: ['Sales rose [[by]] 15% [[to]] $2 million.', 'Unemployment peaked [[at]] 12% [[in]] 2011.'],
    mistakes: [
      { wrong: 'It depends of the situation.', right: 'It depends on the situation.', en: 'Depend + on.', ar: 'الفعل depend يأتي مع on.' },
      { wrong: 'The figure increased with 5%.', right: 'The figure increased by 5%.', en: 'Amount of change → by.', ar: 'مقدار التغيير ← by.' },
    ],
    exercises: [
      mcq('The price increased ______ $50 to $80.', ['from', 'by', 'at'], 'from', 'From (start) … to (end).', 'from للبداية وto للنهاية.'),
      gap('The rate peaked ______ 30% in 2015.', ['at'], 'Peak + at.', 'peak تأتي مع at.'),
      fix('I am interested about economics.', ['I am interested in economics.'], 'Interested + in.', 'interested تأتي مع in.'),
      idf('Arrivals fell with 20% in 2020.', ['Arrivals', 'fell with', '20%', 'in 2020'], 'fell with', 'Amount of change → fell by.', 'مقدار التغيير ← fell by.'),
      mcq('There was a sharp rise ______ prices.', ['of', 'in', 'on'], 'in', 'A rise IN something; a rise OF + amount.', 'a rise in + الشيء، وa rise of + المقدار.', 2),
    ],
  },
  {
    id: 'g-countable', title: 'Countable and uncountable nouns', level: 'Foundation',
    objectives: ['Recognise common uncountable nouns in academic English', 'Use much/many, few/little, amount/number correctly'],
    en: 'Uncountable nouns have no plural and take a singular verb: advice, information, research, equipment, knowledge, evidence, furniture, traffic. Use "many / a few / a number of" with countable plurals and "much / a little / an amount of" with uncountables. To count them, use a unit: a piece of advice, a piece of research.',
    ar: 'الأسماء غير المعدودة ليس لها جمع وتأخذ فعلاً مفرداً، مثل advice وinformation وresearch وequipment وknowledge وevidence وtraffic. نستخدم many وa few وa number of مع المعدود الجمع، وmuch وa little وan amount of مع غير المعدود. وللعدّ نستخدم وحدة مثل a piece of advice. خطأ شائع: كتابة informations أو researches.',
    formula: 'many/few/number + plural countable · much/little/amount + uncountable',
    simple: ['Can you give me some [[advice]]?', 'There are too [[many]] cars.'],
    academic: ['[[A large amount of]] research has been conducted.', '[[Fewer]] students chose science.'],
    mistakes: [
      { wrong: 'They gave me many informations.', right: 'They gave me a lot of information.', en: 'Information is uncountable.', ar: 'information غير معدودة فلا تُجمع ولا تُستخدم مع many.' },
      { wrong: 'The amount of people increased.', right: 'The number of people increased.', en: 'People are countable → number.', ar: 'الناس معدودون ← number.' },
    ],
    exercises: [
      mcq('There is not ______ evidence to support this claim.', ['many', 'much', 'a few'], 'much', 'Evidence is uncountable.', 'evidence غير معدودة ← much.'),
      gap('The ______ of tourists fell in 2020. (number/amount)', ['number'], 'Tourists are countable.', 'السياح معدودون ← number.'),
      fix('Scientists have done many researches on this.', ['Scientists have done a lot of research on this.', 'Scientists have done much research on this.'], 'Research is uncountable.', 'research غير معدودة.'),
      idf('We bought new furnitures for the office.', ['We bought', 'new', 'furnitures', 'for the office'], 'furnitures', 'Furniture has no plural.', 'furniture لا تُجمع.'),
      mcq('______ water is wasted every day.', ['A large number of', 'A large amount of', 'Many'], 'A large amount of', 'Water is uncountable.', 'water غير معدود.', 2),
    ],
  },
  {
    id: 'g-word-order', title: 'Sentence structure and word order', level: 'Foundation',
    objectives: ['Build complete sentences with subject + verb', 'Place adverbs and adjectives correctly', 'Avoid fragments and run-ons'],
    en: 'Every English sentence needs a subject and a finite verb (S + V + O). Adjectives go before nouns (an important issue). Frequency adverbs go before the main verb but after "be" (People often travel; They are often late). Questions invert the auxiliary, but indirect questions do not (I wonder why it is popular).',
    ar: 'كل جملة إنجليزية تحتاج فاعلاً وفعلاً (فاعل + فعل + مفعول). في العربية قد نبدأ بالفعل أو نحذف فعل الكون، لكن في الإنجليزية يجب ذكر الفعل دائماً: The city is beautiful وليس The city beautiful. الصفة تأتي قبل الاسم. ظروف التكرار مثل often تأتي قبل الفعل الرئيسي وبعد be. في السؤال غير المباشر لا نقلب الترتيب: I wonder why it is popular.',
    formula: 'Subject + Verb + Object + Manner + Place + Time',
    simple: ['[[She]] [[speaks]] English well.', 'I [[usually]] walk to work.'],
    academic: ['[[Governments]] [[should invest]] in public transport.', 'It is unclear [[why the figure fell]].'],
    mistakes: [
      { wrong: 'The weather very hot in summer.', right: 'The weather is very hot in summer.', en: 'A verb is required.', ar: 'الفعل to be ضروري في الإنجليزية.' },
      { wrong: 'I don\'t know what is the answer.', right: 'I don\'t know what the answer is.', en: 'Indirect questions use statement order.', ar: 'السؤال غير المباشر يأخذ ترتيب الجملة الخبرية.' },
    ],
    exercises: [
      ord(['always', 'she', 'early', 'arrives'], 'she always arrives early', 'Frequency adverb before the main verb.', 'ظرف التكرار قبل الفعل الرئيسي.'),
      fix('Many people in my country very poor.', ['Many people in my country are very poor.'], 'Missing verb "are".', 'الفعل are ناقص.'),
      mcq('Can you tell me where ______?', ['is the library', 'the library is', 'the library'], 'the library is', 'Indirect question → statement order.', 'سؤال غير مباشر ← ترتيب الخبر.'),
      idf('It is a problem very serious for cities.', ['It is', 'a problem very serious', 'for', 'cities'], 'a problem very serious', 'Adjective before noun: a very serious problem.', 'الصفة قبل الاسم: a very serious problem.'),
      ord(['to', 'governments', 'more', 'spend', 'need', 'on', 'health'], 'governments need to spend more on health', 'S + need to + V + more + on + noun.', 'فاعل + need to + فعل + more + on + اسم.', 3),
    ],
  },
  {
    id: 'g-comparatives', title: 'Comparatives and superlatives', level: 'Intermediate',
    objectives: ['Form comparatives and superlatives correctly', 'Use comparison structures for Task 1 data'],
    en: 'Short adjectives: -er/-est (higher, the highest). Long adjectives: more/most (more expensive). Irregular: good–better–best, bad–worse–worst. Useful Task 1 structures: "twice as high as", "considerably lower than", "the second largest", "X, compared with Y". Never double-mark: "more higher" is wrong.',
    ar: 'الصفات القصيرة نضيف لها er/est (higher، the highest)، والطويلة نستخدم معها more/most (more expensive). وهناك صفات شاذة: good–better–best وbad–worse–worst. تراكيب مفيدة في المهمة الأولى: twice as high as (ضعف)، considerably lower than (أقل بكثير)، the second largest (ثاني أكبر). لا تجمع بين more و-er مثل more higher.',
    formula: 'adj-er than / more adj than · the adj-est / the most adj · as adj as · twice as adj as',
    simple: ['My brother is [[taller than]] me.', 'This is [[the best]] restaurant in town.'],
    academic: ['Spending on housing was [[almost twice as high as]] spending on food.', 'Renewables became [[the largest]] source of power.'],
    mistakes: [
      { wrong: 'London is more bigger than Paris.', right: 'London is bigger than Paris.', en: 'Do not combine more and -er.', ar: 'لا تجمع بين more واللاحقة er.' },
      { wrong: 'It was the most cheap option.', right: 'It was the cheapest option.', en: 'Short adjective → -est.', ar: 'الصفة القصيرة تأخذ est.' },
    ],
    exercises: [
      mcq('Copenhagen grew ______ than Amsterdam.', ['more fast', 'faster', 'more faster'], 'faster', 'Fast → faster.', 'الصفة fast قصيرة، فنقول faster.'),
      gap('Housing was ______ (expensive) category of all.', ['the most expensive'], 'Long adjective + superlative.', 'صفة طويلة في صيغة التفضيل.'),
      fix('Traffic is more worse in the city.', ['Traffic is worse in the city.'], 'Worse is already comparative.', 'worse مقارنة بذاتها.'),
      tr('Food spending was $70. Leisure spending was $35. (twice)', ['Food spending was twice as high as leisure spending.', 'Spending on food was twice as high as spending on leisure.'], 'twice as + adj + as.', 'twice as + صفة + as.'),
      idf('The figure for London was more low than for Paris.', ['The figure', 'for London', 'was more low', 'than for Paris'], 'was more low', 'Low → lower.', 'الصفة low قصيرة، فنقول lower وليس more low.'),
    ],
  },
  {
    id: 'g-modals', title: 'Modal verbs for suggestion, obligation and possibility', level: 'Intermediate',
    objectives: ['Make recommendations in Task 2', 'Express degrees of certainty (hedging)'],
    en: 'Modals are followed by the base verb (should invest, not should to invest / should invests). Use should/ought to for recommendations, must/have to for obligation, can/could/may/might for possibility. Academic writers hedge claims: "This may lead to…" sounds more precise than "This will definitely lead to…".',
    ar: 'الأفعال الناقصة يتبعها الفعل في صيغته الأساسية دون to ودون s: should invest وليس should to invest. نستخدم should للتوصية، وmust/have to للإلزام، وcan/could/may/might للاحتمال. في الكتابة الأكاديمية نخفّف حدة الادعاءات (hedging): This may lead to أدق من This will definitely lead to، وهذا يرفع درجة Lexical Resource وTask Response.',
    formula: 'modal + base verb (no to, no -s)',
    simple: ['You [[should see]] a doctor.', 'It [[might rain]] later.'],
    academic: ['Governments [[should introduce]] stricter regulations.', 'This trend [[may reflect]] changing attitudes.'],
    mistakes: [
      { wrong: 'The government should to build more schools.', right: 'The government should build more schools.', en: 'No "to" after should.', ar: 'لا نضع to بعد should.' },
      { wrong: 'It can causes problems.', right: 'It can cause problems.', en: 'No -s after a modal.', ar: 'لا نضيف s للفعل بعد الفعل الناقص.' },
    ],
    exercises: [
      mcq('Parents ______ limit their children\'s screen time.', ['should', 'should to', 'shoulds'], 'should', 'Modal + base verb.', 'فعل ناقص + فعل أساسي.'),
      fix('Students must to wear uniforms.', ['Students must wear uniforms.'], 'No "to" after must.', 'لا to بعد must.'),
      idf('This policy can reduces traffic congestion.', ['This policy', 'can reduces', 'traffic', 'congestion'], 'can reduces', 'can reduce.', 'الصحيح can reduce.'),
      mcq('Which sentence is best hedged for academic writing?', ['Social media destroys all relationships.', 'Social media may weaken some relationships.', 'Social media always weakens relationships.'], 'Social media may weaken some relationships.', 'Hedging with may + some avoids over-generalisation.', 'التخفيف بـ may وsome يتجنب التعميم المبالغ فيه.', 2),
      tr('It is necessary for companies to protect data. (must)', ['Companies must protect data.'], 'Necessary → must.', 'ضروري ← must.'),
    ],
  },
  {
    id: 'g-gerunds', title: 'Gerunds and infinitives', level: 'Intermediate',
    objectives: ['Choose -ing or to + verb after common verbs', 'Use gerunds as subjects'],
    en: 'Some verbs take -ing (enjoy, avoid, consider, suggest, finish), others take to + verb (decide, want, plan, hope, refuse). Prepositions are always followed by -ing (interested in learning, instead of driving). A gerund can be the subject: "Cycling to work reduces emissions."',
    ar: 'بعض الأفعال يتبعها الفعل مع ing مثل enjoy وavoid وconsider وsuggest، وبعضها يتبعه to + الفعل مثل decide وwant وplan وhope. بعد حروف الجر نستخدم دائماً ing: interested in learning وinstead of driving. ويمكن أن يكون الفعل مع ing فاعلاً في بداية الجملة: Cycling to work reduces emissions.',
    formula: 'enjoy/avoid/suggest + V-ing · decide/plan/hope + to V · preposition + V-ing',
    simple: ['I enjoy [[reading]].', 'She decided [[to study]] medicine.'],
    academic: ['[[Reducing]] car use is essential.', 'Many firms are interested in [[adopting]] shorter weeks.'],
    mistakes: [
      { wrong: 'I suggest to take the train.', right: 'I suggest taking the train.', en: 'Suggest + -ing.', ar: 'suggest يتبعها ing.' },
      { wrong: 'Instead of drive, people should cycle.', right: 'Instead of driving, people should cycle.', en: 'Preposition + -ing.', ar: 'حرف جر + ing.' },
    ],
    exercises: [
      mcq('People should avoid ______ too much sugar.', ['to eat', 'eating', 'eat'], 'eating', 'Avoid + -ing.', 'الفعل avoid يتبعه الفعل مع ing.'),
      gap('The government plans ______ (build) a new hospital.', ['to build'], 'Plan + to V.', 'plan + to + فعل.'),
      fix('He is good at to solve problems.', ['He is good at solving problems.'], 'Preposition "at" + -ing.', 'حرف الجر at + ing.'),
      idf('Learn a language takes time and patience.', ['Learn a language', 'takes', 'time', 'and patience'], 'Learn a language', 'Gerund subject: Learning a language.', 'الفاعل يكون بصيغة ing: Learning.'),
      tr('People should cycle instead of driving. (rather than)', ['People should cycle rather than drive.'], 'Rather than + base verb in parallel structures.', 'rather than + فعل أساسي في التراكيب المتوازية.'),
    ],
  },
  {
    id: 'g-passive', title: 'The passive voice', level: 'Intermediate',
    objectives: ['Form the passive in different tenses', 'Use the passive for process diagrams and formal writing'],
    en: 'Form: be + past participle. Use it when the action is more important than the doer, especially in process descriptions (The glass is crushed and then melted) and formal reports (It is widely believed that…). Change the tense of "be" to change the time: is made / was made / has been made / will be made.',
    ar: 'التكوين: be + التصريف الثالث للفعل. نستخدم المبني للمجهول عندما يكون الحدث أهم من الفاعل، خاصةً في وصف المراحل (The glass is crushed and then melted) وفي التقارير الرسمية (It is widely believed that…). نغيّر زمن be لتغيير زمن الجملة: is made / was made / has been made. وهو أساسي في وصف المخططات العملياتية في المهمة الأولى.',
    formula: 'object + be (any tense) + V3 (+ by agent)',
    simple: ['English [[is spoken]] here.', 'The bridge [[was built]] in 1990.'],
    academic: ['The paper [[is sorted]] and then [[pulped]].', 'It [[has been argued]] that tuition should be free.'],
    mistakes: [
      { wrong: 'The glass is crush into pieces.', right: 'The glass is crushed into pieces.', en: 'Use the past participle.', ar: 'نستخدم التصريف الثالث.' },
      { wrong: 'The problem was happened last year.', right: 'The problem happened last year.', en: 'Intransitive verbs (happen, occur) have no passive.', ar: 'الأفعال اللازمة مثل happen لا تُبنى للمجهول.' },
    ],
    exercises: [
      mcq('In the next stage, the bottles ______ by colour.', ['sort', 'are sorted', 'are sorting'], 'are sorted', 'Process → present passive.', 'وصف مرحلة ← مبني للمجهول في المضارع.'),
      gap('The museum ______ (open) in 1998.', ['was opened'], 'Past passive.', 'مبني للمجهول في الماضي.'),
      tr('Workers collect the waste paper. (passive)', ['The waste paper is collected by workers.', 'The waste paper is collected.'], 'Object → subject; be + V3.', 'المفعول يصبح فاعلاً + be + التصريف الثالث.'),
      fix('The accident was occurred at night.', ['The accident occurred at night.'], '"Occur" cannot be passive.', 'occur لا تُبنى للمجهول.'),
      idf('After drying, the paper is roll into large reels.', ['After drying,', 'the paper', 'is roll', 'into large reels'], 'is roll', 'is rolled.', 'الصحيح is rolled.'),
    ],
  },
  {
    id: 'g-relative', title: 'Relative clauses', level: 'Intermediate',
    objectives: ['Join ideas with who/which/that/where/whose', 'Use commas for non-defining clauses'],
    en: 'Relative clauses add information about a noun. Defining clauses identify the noun (no commas): "Students who work part-time…". Non-defining clauses add extra information (commas, no "that"): "Paris, which has 2,000 hives, …". Do not repeat the pronoun: "the book which I read it" is wrong.',
    ar: 'جمل الصلة تضيف معلومات عن الاسم. الجملة المعرِّفة تحدد الاسم ولا تأخذ فواصل: Students who work part-time. والجملة غير المعرِّفة تضيف معلومة إضافية بين فاصلتين ولا نستخدم فيها that. لا تكرر الضمير كما في العربية («الكتاب الذي قرأته»): الصحيح the book which I read وليس the book which I read it.',
    formula: 'who (people) · which (things) · that (defining only) · where (places) · whose (possession)',
    simple: ['The man [[who lives next door]] is a pilot.', 'This is the town [[where I grew up]].'],
    academic: ['Copenhagen, [[which invested heavily in cycle lanes]], saw rapid growth.', 'Countries [[whose economies depend on tourism]] suffered most.'],
    mistakes: [
      { wrong: 'The city which I visited it was beautiful.', right: 'The city which I visited was beautiful.', en: 'Do not repeat the object pronoun.', ar: 'لا تكرر الضمير العائد كما في العربية.' },
      { wrong: 'My mother, that is a teacher, helps me.', right: 'My mother, who is a teacher, helps me.', en: 'No "that" in non-defining clauses.', ar: 'لا نستخدم that في الجمل غير المعرِّفة.' },
    ],
    exercises: [
      mcq('Students ______ study abroad often become more independent.', ['which', 'who', 'whose'], 'who', 'People → who.', 'للأشخاص نستخدم who.'),
      gap('This is the university ______ my father studied.', ['where'], 'Place → where.', 'للمكان نستخدم where.'),
      fix('The report which I read it was very long.', ['The report which I read was very long.', 'The report that I read was very long.', 'The report I read was very long.'], 'Remove repeated "it".', 'احذف it المكررة.'),
      tr('Tokyo is a huge city. It has excellent public transport. (which)', ['Tokyo, which is a huge city, has excellent public transport.', 'Tokyo is a huge city which has excellent public transport.'], 'Join with which.', 'اربط الجملتين بـ which.'),
      mcq('Families ______ income is low need support.', ['who', 'whose', 'which'], 'whose', 'Possession → whose.', 'للملكية نستخدم whose.', 2),
    ],
  },
  {
    id: 'g-conditionals', title: 'Conditionals', level: 'Intermediate',
    objectives: ['Use zero, first, second and third conditionals', 'Discuss hypothetical solutions in Task 2 and Speaking Part 3'],
    en: 'Zero: If + present, present (general truth). First: If + present, will + verb (real future). Second: If + past, would + verb (unreal/hypothetical present). Third: If + had + V3, would have + V3 (unreal past). Never put "will" in the if-clause. Second conditionals are excellent for Task 2 solutions: "If governments taxed sugar, consumption would fall."',
    ar: 'الصفرية: If + مضارع، مضارع (حقيقة عامة). الأولى: If + مضارع، will + فعل (مستقبل محتمل). الثانية: If + ماضٍ، would + فعل (افتراض غير واقعي في الحاضر). الثالثة: If + had + تصريف ثالث، would have + تصريف ثالث (افتراض في الماضي). لا تضع will بعد if. الشرطية الثانية ممتازة لاقتراح الحلول في المقالة: If governments taxed sugar, consumption would fall.',
    formula: 'If + past simple, would + base verb (2nd) · If + present, will + base verb (1st)',
    simple: ['If it rains, [[I will stay]] at home.', 'If I [[had]] more time, I [[would travel]].'],
    academic: ['If public transport [[were]] free, congestion [[would decrease]].', 'If the policy [[had been introduced]] earlier, fewer jobs [[would have been lost]].'],
    mistakes: [
      { wrong: 'If I will pass, I will celebrate.', right: 'If I pass, I will celebrate.', en: 'No "will" in the if-clause.', ar: 'لا نستخدم will بعد if.' },
      { wrong: 'If I would be rich, I would help.', right: 'If I were rich, I would help.', en: 'Second conditional: past in the if-clause.', ar: 'في الشرطية الثانية نستخدم الماضي بعد if.' },
    ],
    exercises: [
      mcq('If cities ______ more cycle lanes, more people would cycle.', ['build', 'built', 'will build'], 'built', 'Second conditional → past simple.', 'الشرطية الثانية ← ماضٍ بسيط.'),
      gap('If you heat ice, it ______ (melt).', ['melts'], 'Zero conditional → present.', 'الشرطية الصفرية ← مضارع.'),
      fix('If the government will reduce taxes, people will spend more.', ['If the government reduces taxes, people will spend more.'], 'Present after if.', 'مضارع بعد if.'),
      tr('I didn\'t study, so I failed. (If)', ['If I had studied, I would not have failed.', "If I had studied, I wouldn't have failed.", 'If I had studied, I would have passed.'], 'Third conditional for an unreal past.', 'الشرطية الثالثة لافتراض في الماضي.'),
      idf('If I would have more money, I would buy a house.', ['If I would have', 'more money,', 'I would buy', 'a house'], 'If I would have', 'If I had.', 'الصحيح If I had.'),
    ],
  },
  {
    id: 'g-linking', title: 'Linking words and cohesion', level: 'Intermediate',
    objectives: ['Use linkers with correct grammar and punctuation', 'Avoid overusing mechanical linkers'],
    en: 'Contrast: however (new sentence + comma), although/while (+ clause), despite/in spite of (+ noun/-ing). Addition: moreover, furthermore, in addition. Result: therefore, as a result, consequently. Examiners penalise mechanical overuse (Firstly… Secondly… Moreover… Furthermore… in every paragraph). Use reference words (this, these, such) to connect ideas naturally.',
    ar: 'للتضاد: however في بداية جملة جديدة يتبعها فاصلة، وalthough/while يتبعها جملة، وdespite/in spite of يتبعها اسم أو ing. للإضافة: moreover وfurthermore وin addition. للنتيجة: therefore وas a result. الممتحن يخصم على الإفراط الآلي في أدوات الربط. استخدم كلمات الإحالة مثل this وthese وsuch لربط الأفكار بشكل طبيعي، فهذا يرفع درجة Coherence and Cohesion.',
    formula: 'Although + clause, … · Despite + noun/V-ing, … · … . However, …',
    simple: ['[[Although]] it was raining, we went out.', 'It was expensive. [[However]], it was worth it.'],
    academic: ['[[Despite]] rising costs, demand remained stable.', 'Fees deter poorer students. [[As a result]], talent is wasted.'],
    mistakes: [
      { wrong: 'Despite it was expensive, I bought it.', right: 'Although it was expensive, I bought it.', en: 'Despite + noun/-ing, not a clause.', ar: 'despite يتبعها اسم أو ing وليس جملة كاملة.' },
      { wrong: 'Although he was tired, but he worked.', right: 'Although he was tired, he worked.', en: 'Do not use although and but together.', ar: 'لا نجمع although وbut في جملة واحدة (على عكس العربية «رغم… إلا أن»).' },
    ],
    exercises: [
      mcq('______ the high cost, many families choose private schools.', ['Although', 'Despite', 'However'], 'Despite', 'Followed by a noun phrase → despite.', 'يتبعها اسم ← despite.'),
      fix('Although the city is crowded, but it is exciting.', ['Although the city is crowded, it is exciting.', 'The city is crowded, but it is exciting.'], 'Remove "but".', 'احذف but.'),
      gap('Fees are high. ______, many students cannot afford university. (result)', ['As a result', 'Therefore', 'Consequently'], 'Result linker + comma.', 'أداة نتيجة + فاصلة.'),
      idf('Despite of the rain, the match continued.', ['Despite of', 'the rain,', 'the match', 'continued'], 'Despite of', '"Despite" or "in spite of" — never "despite of".', 'نقول despite أو in spite of وليس despite of.'),
      tr('It was cheap. It was poor quality. (although)', ['Although it was cheap, it was poor quality.', 'It was poor quality although it was cheap.', 'Although it was poor quality, it was cheap.'], 'Although + clause.', 'although + جملة.', 2),
    ],
  },
  {
    id: 'g-punctuation', title: 'Punctuation and sentence boundaries', level: 'Intermediate',
    objectives: ['Avoid comma splices and run-on sentences', 'Use commas after introductory phrases'],
    en: 'A comma cannot join two complete sentences (comma splice): "Cities are crowded, people are stressed" is wrong. Use a full stop, a semicolon, or a conjunction (and, but, so, because). Put a comma after introductory words and clauses (However, … / In 2010, … / If prices rise, …). Capitalise the first word, proper nouns, nationalities and languages.',
    ar: 'لا يجوز ربط جملتين كاملتين بفاصلة فقط (comma splice)، وهذا خطأ شائع لأن العربية تسمح بتتابع الجمل بالفواصل. استخدم نقطة أو فاصلة منقوطة أو أداة ربط (and, but, so, because). ضع فاصلة بعد الكلمات والعبارات التمهيدية مثل However, أو In 2010,. واكتب بحرف كبير أول الجملة وأسماء الأعلام والجنسيات واللغات مثل English وArabic.',
    formula: 'Sentence. Sentence. · Sentence; sentence. · Sentence, and/but/so sentence.',
    simple: ['It was late[[,]] so we left.', '[[However,]] the results were positive.'],
    academic: ['Coal use fell sharply[[;]] renewables, by contrast, quadrupled.', '[[In 2020,]] arrivals dropped to 3 million.'],
    mistakes: [
      { wrong: 'Many people move to cities, they want better jobs.', right: 'Many people move to cities because they want better jobs.', en: 'Comma splice → add a conjunction or full stop.', ar: 'ربط جملتين بفاصلة خطأ؛ أضف أداة ربط أو نقطة.' },
      { wrong: 'i speak arabic and english.', right: 'I speak Arabic and English.', en: 'Capitalise I and languages.', ar: 'الضمير I وأسماء اللغات تُكتب بحرف كبير.' },
    ],
    exercises: [
      mcq('Which sentence is correctly punctuated?', ['Prices rose, demand fell.', 'Prices rose; demand fell.', 'Prices rose demand fell.'], 'Prices rose; demand fell.', 'A semicolon can join two related sentences.', 'الفاصلة المنقوطة تربط جملتين مترابطتين.'),
      fix('Tourism creates jobs, it also damages the environment.', ['Tourism creates jobs, but it also damages the environment.', 'Tourism creates jobs. It also damages the environment.', 'Tourism creates jobs; it also damages the environment.'], 'Fix the comma splice.', 'أصلح خطأ الفاصلة.'),
      idf('Students from china often study in Australia.', ['Students', 'from china', 'often study', 'in Australia'], 'from china', 'China needs a capital letter.', 'China تُكتب بحرف كبير.'),
      gap('______ the number of visitors rose. (However + comma)', ['However,'], 'Introductory linker + comma.', 'أداة تمهيدية + فاصلة.'),
      fix('If prices rise people buy less.', ['If prices rise, people buy less.'], 'Comma after an introductory if-clause.', 'فاصلة بعد جملة الشرط في البداية.', 1),
    ],
  },
  {
    id: 'g-complex', title: 'Compound and complex sentences', level: 'Advanced',
    objectives: ['Combine simple sentences with coordination and subordination', 'Show grammatical range for Band 6.5+'],
    en: 'Band 6 requires "a mix of simple and complex sentence forms"; Band 7 requires "a variety of complex structures". Compound sentences join equal clauses (and, but, so). Complex sentences use subordinators (because, although, when, unless, which, so that) or participle clauses ("Having analysed the data, …"). Aim for variety, not length.',
    ar: 'الدرجة 6 تتطلب «مزيجاً من الجمل البسيطة والمركبة»، والدرجة 7 تتطلب «تنوعاً في التراكيب المعقدة». الجملة المركبة (compound) تربط جملتين متساويتين بـ and أو but أو so. والجملة المعقدة (complex) تستخدم أدوات تبعية مثل because وalthough وwhen وunless وso that أو جمل اسم الفاعل مثل Having analysed the data. الهدف التنوع وليس طول الجملة.',
    formula: 'Main clause + subordinator + clause · Participle clause, main clause',
    simple: ['I was tired, [[so]] I went to bed.', '[[Because]] it was cold, we stayed inside.'],
    academic: ['[[Unless]] governments act, emissions will continue to rise.', '[[Faced with rising rents]], many young people remain at home.'],
    mistakes: [
      { wrong: 'Because prices are high. Many people cannot buy houses.', right: 'Because prices are high, many people cannot buy houses.', en: 'A subordinate clause alone is a fragment.', ar: 'جملة التبعية وحدها جملة ناقصة.' },
      { wrong: 'Having finished the report, the computer crashed.', right: 'Having finished the report, I found that the computer had crashed.', en: 'Dangling participle: the subject must be the doer.', ar: 'جملة اسم الفاعل يجب أن يكون فاعلها هو فاعل الجملة الرئيسية.' },
    ],
    exercises: [
      tr('Public transport is cheap. Many people still drive. (although)', ['Although public transport is cheap, many people still drive.', 'Many people still drive although public transport is cheap.'], 'Subordinate contrast.', 'جملة تبعية للتضاد.'),
      mcq('______ the results carefully, the team published the study.', ['Having checked', 'Checked', 'To have check'], 'Having checked', 'Perfect participle shows the earlier action.', 'اسم الفاعل التام يدل على الحدث السابق.'),
      fix('Although many people support the idea. It is expensive.', ['Although many people support the idea, it is expensive.'], 'Join the fragment to the main clause.', 'اربط الجملة الناقصة بالجملة الرئيسية.'),
      tr('Schools should teach coding. Students will need it for future jobs. (so that / because)', ['Schools should teach coding because students will need it for future jobs.', 'Schools should teach coding so that students are prepared for future jobs.'], 'Add reason/purpose clause.', 'أضف جملة سبب أو غرض.'),
      ord(['unless', 'action', 'is', 'taken', 'worsen', 'will', 'the problem'], 'unless action is taken the problem will worsen', 'Unless + clause, main clause.', 'unless + جملة، ثم الجملة الرئيسية.', 3),
    ],
  },
  {
    id: 'g-reported', title: 'Reported speech and reporting verbs', level: 'Advanced',
    objectives: ['Report statements and questions', 'Use academic reporting verbs (argue, claim, suggest)'],
    en: 'When reporting past speech, tenses usually move back (is → was, will → would). Reported questions use statement word order without a question mark (She asked where I lived). In academic writing, reporting verbs show your stance: "argue", "claim" (more doubtful), "suggest", "acknowledge", "point out". Note the patterns: suggest + -ing / that; argue that.',
    ar: 'عند نقل كلام قيل في الماضي نرجع الأزمنة خطوة للخلف (is ← was، will ← would). والسؤال المنقول يأخذ ترتيب الجملة الخبرية دون علامة استفهام (She asked where I lived). في الكتابة الأكاديمية تُظهر أفعال النقل موقفك: argue (يجادل)، claim (يدّعي، فيه تشكيك)، suggest (يقترح)، acknowledge (يعترف). انتبه للتراكيب: suggest + ing أو that.',
    formula: 'said (that) + backshifted clause · asked + wh-word + statement order',
    simple: ['He said he [[was]] tired.', 'She asked me where I [[lived]].'],
    academic: ['Critics [[argue that]] free tuition is unaffordable.', 'The researchers [[acknowledged that]] the link was difficult to prove.'],
    mistakes: [
      { wrong: 'He asked me where do I live.', right: 'He asked me where I lived.', en: 'Statement order in reported questions.', ar: 'ترتيب الخبر في السؤال المنقول.' },
      { wrong: 'She suggested me to apply.', right: 'She suggested that I apply. / She suggested applying.', en: 'Suggest does not take object + to.', ar: 'suggest لا يتبعها مفعول + to.' },
    ],
    exercises: [
      tr('"I will call you tomorrow," she said. (reported)', ['She said she would call me the next day.', 'She said that she would call me the next day.', 'She said she would call me the following day.'], 'will → would; tomorrow → the next day.', 'will ← would، وtomorrow ← the next day.'),
      mcq('The interviewer asked ______.', ['what was my name', 'what my name was', 'what is my name?'], 'what my name was', 'Statement order.', 'ترتيب الجملة الخبرية.'),
      fix('My teacher suggested me to read more.', ['My teacher suggested that I read more.', 'My teacher suggested reading more.', 'My teacher suggested that I should read more.'], 'Suggest + that-clause / -ing.', 'suggest + that أو ing.'),
      mcq('Which reporting verb shows the writer doubts the claim?', ['demonstrate', 'claim', 'show'], 'claim', '"Claim" signals the writer does not necessarily accept it.', 'claim تدل على أن الكاتب لا يسلّم بالادعاء بالضرورة.'),
      idf('She asked why was the shop closed.', ['She asked', 'why was the shop', 'closed', '.'], 'why was the shop', 'why the shop was closed.', 'الصحيح why the shop was closed.'),
    ],
  },
  {
    id: 'g-common-errors', title: 'Common errors of Arabic-speaking IELTS candidates', level: 'Advanced',
    objectives: ['Recognise L1-transfer errors', 'Self-edit Writing before submission'],
    en: 'Frequent transfer errors: omitting "be" (The city very big), overusing "the" with general nouns, repeating object pronouns in relative clauses, comma splices, "although … but", missing -s on third-person verbs, confusing "make/do" (make homework → do homework), and using "very" instead of precise adjectives. Build a personal checklist from your Mistake Notebook and check every essay against it.',
    ar: 'أخطاء شائعة ناتجة عن التأثر بالعربية: حذف فعل الكون (The city very big)، والإفراط في استخدام the مع الأسماء العامة، وتكرار الضمير في جمل الصلة، وربط الجمل بالفواصل، والجمع بين although وbut، وحذف s مع he/she/it، والخلط بين make وdo (الصحيح do homework)، والإكثار من very بدل صفات دقيقة. أنشئ قائمة تدقيق شخصية من «دفتر الأخطاء» وراجع كل مقال بها قبل التسليم.',
    formula: 'Self-edit checklist: verb? article? agreement? sentence boundary? word choice?',
    simple: ['The city [[is]] very big.', 'I [[do]] my homework every evening.'],
    academic: ['[[Ø]] Education plays a vital role in [[Ø]] society.', 'This is a [[significant]] problem (not "very big problem").'],
    mistakes: [
      { wrong: 'I made my homework.', right: 'I did my homework.', en: 'Collocation: do homework.', ar: 'المتلازمة الصحيحة do homework.' },
      { wrong: 'This problem is very very big.', right: 'This problem is extremely serious.', en: 'Use precise vocabulary instead of repeating "very".', ar: 'استخدم مفردات دقيقة بدلاً من تكرار very.' },
    ],
    exercises: [
      fix('The unemployment is very big problem in my country.', ['Unemployment is a serious problem in my country.', 'Unemployment is a big problem in my country.', 'Unemployment is a very big problem in my country.'], 'No "the" with a general noun; add "a".', 'لا the مع الاسم العام، وأضف a.'),
      mcq('Choose the correct collocation: ______ a mistake', ['do', 'make', 'have'], 'make', 'make a mistake / do homework.', 'make a mistake وdo homework.'),
      idf('My brother he works in Riyadh.', ['My brother', 'he', 'works', 'in Riyadh'], 'he', 'Do not repeat the subject with a pronoun.', 'لا تكرر الفاعل بضمير.'),
      fix('Although the test was hard but I passed.', ['Although the test was hard, I passed.', 'The test was hard, but I passed.'], 'Remove "but".', 'احذف but.'),
      fix('She go to university by bus.', ['She goes to university by bus.'], 'Third-person -s.', 'إضافة s مع she.', 1),
    ],
  },
  {
    id: 'g-advanced-structures', title: 'Advanced structures for Band 7+', level: 'Advanced',
    objectives: ['Use cleft sentences, inversion and nominalisation accurately', 'Increase grammatical range without errors'],
    en: 'Higher bands reward a wide range of structures used accurately. Nominalisation turns verbs into nouns for an academic style (Prices increased → The increase in prices…). Cleft sentences add emphasis (What matters most is…; It is education that…). Negative inversion is formal (Not only does it reduce costs, but it also…). Use them sparingly and correctly; one error-free complex structure is better than three faulty ones.',
    ar: 'الدرجات العليا تكافئ التنوع الواسع في التراكيب مع الدقة. التحويل إلى اسم (nominalisation) يمنح أسلوباً أكاديمياً: Prices increased ← The increase in prices. وجمل التوكيد (cleft) مثل What matters most is أو It is education that. والقلب بعد النفي أسلوب رسمي: Not only does it reduce costs, but it also… استخدمها باعتدال وبدقة؛ فتركيب واحد صحيح أفضل من ثلاثة فيها أخطاء.',
    formula: 'Not only + aux + S + V, but S also V · What + clause + is … · The + noun (of/in) …',
    simple: ['[[What I need]] is more time.', '[[Not only]] is it cheap, but it is also fast.'],
    academic: ['[[The rapid growth of]] cities has strained infrastructure.', '[[It is]] early intervention [[that]] produces the best outcomes.'],
    mistakes: [
      { wrong: 'Not only it reduces cost, but also saves time.', right: 'Not only does it reduce costs, but it also saves time.', en: 'Inversion after "not only".', ar: 'القلب بعد not only: does + فاعل + فعل.' },
      { wrong: 'The increase of prices was sharp.', right: 'The increase in prices was sharp.', en: 'Increase in + thing.', ar: 'increase in + الشيء.' },
    ],
    exercises: [
      tr('Unemployment rose rapidly. This worried economists. (The rapid…)', ['The rapid rise in unemployment worried economists.', 'The rapid increase in unemployment worried economists.'], 'Nominalise the verb.', 'حوّل الفعل إلى اسم.'),
      mcq('Not only ______ pollution, but it also saves money.', ['cycling reduces', 'does cycling reduce', 'cycling does reduce'], 'does cycling reduce', 'Inversion: aux + subject + verb.', 'القلب: فعل مساعد + فاعل + فعل.'),
      tr('Education matters most. (What…)', ['What matters most is education.'], 'Cleft: What + clause + is + focus.', 'جملة توكيد: What + جملة + is + المركز.'),
      fix('Rarely people complain about it.', ['Rarely do people complain about it.'], 'Inversion after "rarely".', 'القلب بعد rarely.'),
      idf('There was a significant decrease of the number of visitors.', ['There was', 'a significant decrease', 'of the number', 'of visitors'], 'of the number', 'decrease in the number.', 'الصحيح decrease in the number.'),
    ],
  },
]

export const GRAMMAR_BY_ID = Object.fromEntries(GRAMMAR.map((l) => [l.id, l]))
