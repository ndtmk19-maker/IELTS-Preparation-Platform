import type { Bi } from '../lib/types'

export type Series = { name: string; values: number[] }
export type Chart =
  | { kind: 'line'; unit: string; xLabels: string[]; series: Series[]; yMax: number }
  | { kind: 'bar'; unit: string; xLabels: string[]; series: Series[]; yMax: number }
  | { kind: 'pie'; unit: '%'; pies: { title: string; slices: { label: string; value: number }[] }[] }
  | { kind: 'table'; unit: string; head: string[]; rows: (string | number)[][] }
  | { kind: 'process'; steps: string[] }
  | { kind: 'map'; before: { title: string; items: { x: number; y: number; w: number; h: number; label: string }[] }; after: { title: string; items: { x: number; y: number; w: number; h: number; label: string }[] } }
  | { kind: 'mixed'; unit: string; unit2: string; xLabels: string[]; bars: Series; line: Series; yMax: number; y2Max: number }

export type Task1 = {
  id: string
  type: 'line' | 'bar' | 'pie' | 'table' | 'process' | 'map' | 'mixed'
  title: string
  prompt: string
  chart: Chart
  keyFeatures: string[] // facts a good overview / body must cover (derived from the data)
  keywords: string[]
}

export type Task2 = {
  id: string
  type: 'opinion' | 'discussion' | 'advantages' | 'problem' | 'causes' | 'twopart'
  topic: string
  prompt: string
  parts: string[] // what the question requires you to address
  keywords: string[]
  ideas: { side: string; points: string[] }[]
  structure: string[]
}

const T1_TAIL = 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.'

export const TASK1: Task1[] = [
  {
    id: 't1-line-cycling',
    type: 'line',
    title: 'Commuting by bicycle in three cities',
    prompt: 'The line graph shows the percentage of commuters who travelled to work by bicycle in three cities between 2000 and 2020. ' + T1_TAIL,
    chart: {
      kind: 'line',
      unit: '% of commuters',
      yMax: 40,
      xLabels: ['2000', '2005', '2010', '2015', '2020'],
      series: [
        { name: 'Amsterdam', values: [28, 30, 31, 33, 36] },
        { name: 'Copenhagen', values: [20, 24, 29, 33, 35] },
        { name: 'London', values: [2, 3, 4, 5, 7] },
      ],
    },
    keyFeatures: ['all three cities increased', 'Amsterdam highest for most of the period', 'Copenhagen rose fastest and almost caught up (35% vs 36%)', 'London much lower, 2% to 7%'],
    keywords: ['bicycle', 'commuters', 'percentage', 'amsterdam', 'copenhagen', 'london', '2000', '2020'],
  },
  {
    id: 't1-bar-spending',
    type: 'bar',
    title: 'Household spending in two years',
    prompt: 'The bar chart compares the average weekly household spending on four categories in one country in 1995 and 2015. ' + T1_TAIL,
    chart: {
      kind: 'bar',
      unit: 'US$ per week',
      yMax: 160,
      xLabels: ['Housing', 'Food', 'Transport', 'Leisure'],
      series: [
        { name: '1995', values: [80, 70, 40, 30] },
        { name: '2015', values: [150, 75, 55, 60] },
      ],
    },
    keyFeatures: ['housing highest and almost doubled (80 to 150)', 'leisure doubled (30 to 60)', 'food almost unchanged (70 to 75)', 'transport rose moderately (40 to 55)'],
    keywords: ['spending', 'household', 'housing', 'food', 'transport', 'leisure', '1995', '2015'],
  },
  {
    id: 't1-pie-energy',
    type: 'pie',
    title: 'Electricity sources',
    prompt: 'The pie charts show the sources of electricity generated in one country in 2005 and 2025. ' + T1_TAIL,
    chart: {
      kind: 'pie',
      unit: '%',
      pies: [
        { title: '2005', slices: [{ label: 'Coal', value: 45 }, { label: 'Gas', value: 30 }, { label: 'Nuclear', value: 15 }, { label: 'Renewables', value: 10 }] },
        { title: '2025', slices: [{ label: 'Coal', value: 10 }, { label: 'Gas', value: 35 }, { label: 'Nuclear', value: 15 }, { label: 'Renewables', value: 40 }] },
      ],
    },
    keyFeatures: ['coal fell sharply 45% to 10%', 'renewables quadrupled 10% to 40% and became largest', 'gas rose slightly 30% to 35%', 'nuclear unchanged at 15%'],
    keywords: ['electricity', 'coal', 'gas', 'nuclear', 'renewable', '2005', '2025'],
  },
  {
    id: 't1-table-museums',
    type: 'table',
    title: 'Museum visitors',
    prompt: 'The table shows the number of visitors (in millions) to four museums in 2010, 2015 and 2020. ' + T1_TAIL,
    chart: {
      kind: 'table',
      unit: 'millions of visitors',
      head: ['Museum', '2010', '2015', '2020'],
      rows: [
        ['Science Museum', 2.4, 3.1, 1.2],
        ['History Museum', 4.0, 4.2, 1.8],
        ['Art Gallery', 1.5, 2.6, 0.9],
        ['Natural History', 3.3, 3.5, 1.6],
      ],
    },
    keyFeatures: ['all rose 2010–2015 then fell sharply in 2020', 'History Museum most visited throughout', 'Art Gallery grew most 2010–2015 (1.5 to 2.6) but lowest', '2020 figures less than half of 2015'],
    keywords: ['visitors', 'museum', 'million', '2010', '2015', '2020'],
  },
  {
    id: 't1-process-paper',
    type: 'process',
    title: 'Recycling paper',
    prompt: 'The diagram shows the stages in recycling waste paper. ' + T1_TAIL,
    chart: { kind: 'process', steps: ['Collection from homes and offices', 'Sorting by paper grade', 'Pulping with water and chemicals', 'Screening to remove staples and plastic', 'De-inking', 'Pressing and drying on heated rollers', 'Rolled into new paper'] },
    keyFeatures: ['seven stages from collection to new rolls', 'linear process', 'cleaning stages: screening and de-inking', 'uses water, chemicals and heat'],
    keywords: ['paper', 'stage', 'collected', 'sorted', 'pulp', 'ink', 'dried', 'rolled'],
  },
  {
    id: 't1-map-town',
    type: 'map',
    title: 'Changes to a town centre',
    prompt: 'The maps show the centre of Westbrook in 2000 and today. ' + T1_TAIL,
    chart: {
      kind: 'map',
      before: { title: '2000', items: [{ x: 10, y: 10, w: 120, h: 60, label: 'Factory' }, { x: 150, y: 10, w: 100, h: 60, label: 'Car park' }, { x: 10, y: 90, w: 240, h: 20, label: 'Main Road' }, { x: 10, y: 130, w: 110, h: 60, label: 'Shops' }, { x: 140, y: 130, w: 110, h: 60, label: 'Park' }] },
      after: { title: 'Today', items: [{ x: 10, y: 10, w: 120, h: 60, label: 'Apartments' }, { x: 150, y: 10, w: 100, h: 60, label: 'Library' }, { x: 10, y: 90, w: 240, h: 20, label: 'Main Road (pedestrian)' }, { x: 10, y: 130, w: 110, h: 60, label: 'Shops & cafés' }, { x: 140, y: 130, w: 110, h: 60, label: 'Park + playground' }] },
    },
    keyFeatures: ['industrial/car use replaced by residential and community use', 'factory → apartments', 'car park → library', 'main road pedestrianised; park kept with playground added'],
    keywords: ['factory', 'apartments', 'car park', 'library', 'road', 'park', 'replaced', 'converted'],
  },
  {
    id: 't1-mixed-tourism',
    type: 'mixed',
    title: 'Tourist arrivals and spending',
    prompt: 'The chart shows the number of international tourist arrivals (bars) and average spending per tourist (line) in one country from 2016 to 2022. ' + T1_TAIL,
    chart: { kind: 'mixed', unit: 'arrivals (millions)', unit2: 'spending per tourist (US$)', yMax: 12, y2Max: 1600, xLabels: ['2016', '2018', '2020', '2022'], bars: { name: 'Arrivals', values: [8, 10, 3, 9] }, line: { name: 'Spending', values: [900, 950, 1400, 1100] } },
    keyFeatures: ['arrivals peaked 2018 (10m), fell to 3m in 2020, recovered to 9m', 'spending moved in the opposite direction in 2020 (peak 1,400)', 'inverse relationship in 2020'],
    keywords: ['tourist', 'arrivals', 'spending', 'million', '2016', '2022'],
  },
]

export const TASK2: Task2[] = [
  {
    id: 't2-opinion-uni',
    type: 'opinion',
    topic: 'Education',
    prompt: 'Some people believe that university education should be free for all students. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    parts: ['State your position clearly (agree / disagree / partly)', 'Support it with developed reasons', 'Keep the same position from introduction to conclusion'],
    keywords: ['university', 'free', 'students', 'education', 'tuition', 'government'],
    ideas: [
      { side: 'For free education', points: ['equal opportunity regardless of family income', 'society benefits from a skilled workforce', 'reduces graduate debt'] },
      { side: 'Against', points: ['high cost to taxpayers', 'may lower quality if underfunded', 'graduates often earn more, so they could contribute'] },
    ],
    structure: ['Introduction: paraphrase + clear position', 'Body 1: main reason + example', 'Body 2: second reason or concession + refutation', 'Conclusion: restate position'],
  },
  {
    id: 't2-discussion-cities',
    type: 'discussion',
    topic: 'Society',
    prompt: 'Some people think that it is better to live in a big city, while others believe that small towns offer a better quality of life. Discuss both views and give your own opinion. Write at least 250 words.',
    parts: ['Discuss the big-city view', 'Discuss the small-town view', 'Give your own opinion'],
    keywords: ['city', 'cities', 'town', 'quality of life', 'live'],
    ideas: [
      { side: 'Big city', points: ['more jobs and higher salaries', 'better hospitals and universities', 'cultural variety'] },
      { side: 'Small town', points: ['lower cost of living', 'less pollution and traffic', 'stronger community ties'] },
    ],
    structure: ['Introduction: paraphrase both views + your opinion', 'Body 1: view A with reasons', 'Body 2: view B with reasons', 'Conclusion: summarise and restate your opinion'],
  },
  {
    id: 't2-adv-remote',
    type: 'advantages',
    topic: 'Work',
    prompt: 'More and more people are working from home rather than in an office. Do the advantages of this development outweigh the disadvantages? Write at least 250 words.',
    parts: ['Explain advantages', 'Explain disadvantages', 'Say clearly which outweighs the other'],
    keywords: ['working from home', 'home', 'office', 'remote', 'advantages', 'disadvantages'],
    ideas: [
      { side: 'Advantages', points: ['no commuting time or cost', 'flexibility for families', 'companies save on office space'] },
      { side: 'Disadvantages', points: ['isolation and weaker teamwork', 'blurred work-life boundaries', 'harder for new staff to learn'] },
    ],
    structure: ['Introduction: paraphrase + which outweighs', 'Body 1: the weaker side', 'Body 2: the stronger side', 'Conclusion: restate judgement'],
  },
  {
    id: 't2-problem-obesity',
    type: 'problem',
    topic: 'Health',
    prompt: 'In many countries, the number of children who are overweight is increasing. What are the main problems caused by this, and what measures could be taken to solve them? Write at least 250 words.',
    parts: ['Identify problems', 'Propose specific solutions linked to the problems'],
    keywords: ['children', 'overweight', 'obesity', 'health', 'problems', 'solutions'],
    ideas: [
      { side: 'Problems', points: ['long-term illnesses such as diabetes', 'pressure on health services', 'low self-esteem and bullying'] },
      { side: 'Solutions', points: ['healthier school meals', 'daily physical activity in schools', 'limits on advertising unhealthy food to children'] },
    ],
    structure: ['Introduction: paraphrase + outline', 'Body 1: problems with examples', 'Body 2: matching solutions', 'Conclusion: summary'],
  },
  {
    id: 't2-causes-reading',
    type: 'causes',
    topic: 'Culture',
    prompt: 'Fewer young people today read books for pleasure. What are the causes of this, and what effects might it have on society? Write at least 250 words.',
    parts: ['Explain causes', 'Explain effects'],
    keywords: ['young people', 'read', 'books', 'reading', 'pleasure', 'causes', 'effects'],
    ideas: [
      { side: 'Causes', points: ['competition from smartphones and video platforms', 'heavy school workload', 'short attention spans encouraged by social media'] },
      { side: 'Effects', points: ['weaker vocabulary and writing skills', 'less empathy and imagination', 'reduced ability to concentrate on long texts'] },
    ],
    structure: ['Introduction', 'Body 1: causes', 'Body 2: effects', 'Conclusion'],
  },
  {
    id: 't2-twopart-tourism',
    type: 'twopart',
    topic: 'Travel',
    prompt: 'International tourism has grown rapidly in recent decades. Why do people travel abroad so often? Is this a positive or negative development? Write at least 250 words.',
    parts: ['Answer question 1: reasons people travel abroad', 'Answer question 2: positive or negative, with your view'],
    keywords: ['tourism', 'travel', 'abroad', 'international', 'positive', 'negative'],
    ideas: [
      { side: 'Reasons', points: ['cheaper flights', 'social media inspiration', 'higher incomes'] },
      { side: 'Evaluation', points: ['economic benefits and cultural exchange', 'environmental damage and over-tourism'] },
    ],
    structure: ['Introduction: paraphrase + brief answers to both questions', 'Body 1: question 1', 'Body 2: question 2 with clear view', 'Conclusion'],
  },
]

/**
 * Illustrative model answers written for this platform. They are labelled "Band X-style"
 * to show typical features at each level; they are NOT officially scored responses.
 */
export const LADDER: Record<string, { band: number; text: string; notes: Bi }[]> = {
  't2-opinion-uni': [
    { band: 5, notes: { en: 'Position is clear but ideas are listed, not developed. Frequent grammar errors and repetition of "free".', ar: 'الموقف واضح لكن الأفكار مسرودة دون تطوير، مع أخطاء نحوية متكررة وتكرار لكلمة free.' }, text: 'Nowadays many people think university should be free for all student. I agree with this idea because it have many advantage.\n\nFirstly, free university is good for poor people. If university is not free, poor student can not go there and they will not get good job. Also free university is good for country because country need many educated people.\n\nSecondly, many students have big debt after university. This is very bad for them because they must pay money for many years. If university is free they will not have this problem.\n\nHowever some people say free university is expensive for government and the tax will be more high. Also some student go to university but they not study hard because it is free. But I think government can pay because education is very important for the future and for the economy of the country.\n\nIn conclusion, I agree that university should be free because it is good for poor people and for country.' },
    { band: 6, notes: { en: 'Relevant position and main ideas with some support. Linking is adequate but mechanical; some errors in complex sentences.', ar: 'موقف مناسب وأفكار رئيسية مع بعض الدعم. الربط مقبول لكنه آلي، وتوجد أخطاء في الجمل المركبة.' }, text: 'It is often argued that higher education should be provided free of charge to every student. I largely agree with this view, because free tuition gives equal opportunities and benefits the whole society.\n\nThe main reason is that free education allows talented students from poor families to study. In many countries, tuition fees are very high, so some young people decide not to go to university even if they are clever. For example, in my country many students start working after school because their families cannot pay. If university was free, these students could develop their skills.\n\nIn addition, the country also benefits. Graduates usually get better jobs and pay more taxes, so the money that the government spends on education comes back later. Moreover, a country with many educated workers can compete better in the global economy.\n\nOn the other hand, it is true that free university costs a lot of money. However, I believe this cost is an investment rather than a waste.\n\nIn conclusion, although free university education is expensive, I agree that it should be available to all students because it creates equal opportunities and helps the economy.' },
    { band: 7, notes: { en: 'Clear position throughout; ideas extended and supported. Flexible linking, good range of vocabulary with occasional slips.', ar: 'موقف واضح طوال المقال، والأفكار مطوّرة ومدعومة. ربط مرن ومفردات متنوعة مع هفوات قليلة.' }, text: 'Whether university education should be funded entirely by the state is a contentious issue. In my view, tuition should be free for all students, although this policy needs to be designed carefully to remain affordable.\n\nThe strongest argument for free higher education is that it removes financial barriers to opportunity. When fees are high, the decision to study is often determined by family income rather than ability. Capable students from low-income households may avoid university altogether to escape years of debt, which is both unfair to them and wasteful for society. Removing fees ensures that places are allocated on merit.\n\nFurthermore, the economic return justifies the public cost. Graduates tend to earn higher salaries and therefore contribute more in income tax over their careers. Countries such as Germany, where tuition is largely free, continue to produce highly skilled engineers and researchers, which strengthens their industries.\n\nCritics rightly point out that free tuition places a heavy burden on taxpayers and could lead to overcrowded, underfunded institutions. Nevertheless, this risk can be managed by linking funding to student numbers and by investing in vocational alternatives for those who do not wish to attend university.\n\nIn conclusion, I strongly believe that free university education is a worthwhile investment, provided that governments fund it adequately and maintain quality.' },
    { band: 8, notes: { en: 'Fully developed response; ideas logically sequenced with skilful cohesion. Wide, precise vocabulary; rare errors.', ar: 'استجابة مطوّرة بالكامل، وأفكار متسلسلة منطقياً بربط متقن. مفردات واسعة ودقيقة وأخطاء نادرة.' }, text: 'The proposal that university tuition should be free for every student raises fundamental questions about fairness and public spending. I agree with it to a large extent, since the social and economic benefits of widening access outweigh the considerable costs.\n\nFirst and foremost, free tuition decouples educational attainment from family wealth. Where fees are substantial, prospective students from disadvantaged backgrounds are often deterred not by a lack of ability but by an understandable reluctance to accumulate debt. The consequence is a talent pool that is narrower than it should be, and a society in which privilege is reproduced across generations. Abolishing fees would allow admission to depend on academic potential alone.\n\nSecondly, higher education generates returns that extend well beyond the individual graduate. A highly educated workforce attracts investment, drives innovation and, through higher lifetime earnings, yields greater tax revenue. Viewed in this light, public funding of universities is less a subsidy than a long-term investment whose costs are gradually recovered.\n\nAdmittedly, a universal entitlement is expensive, and if funding fails to keep pace with enrolment, quality may decline. This concern, however, argues for adequate investment rather than for reintroducing fees, and it can be addressed by expanding high-quality vocational routes so that university is not seen as the only path to success.\n\nOverall, I am convinced that free university education, if properly resourced, is both a just and an economically rational policy.' },
    { band: 9, notes: { en: 'Fully addresses the task with a sophisticated, well-supported position. Cohesion is effortless; vocabulary and grammar are natural, precise and error-free.', ar: 'معالجة كاملة للمهمة بموقف متقن ومدعوم. الترابط سلس تماماً، والمفردات والقواعد طبيعية ودقيقة وخالية من الأخطاء.' }, text: 'Few policy questions expose the tension between equity and fiscal prudence as sharply as the funding of higher education. I broadly endorse the principle that university should be free at the point of use, although I would argue that its value depends on how such a system is financed and safeguarded.\n\nThe moral case rests on equality of opportunity. Tuition fees, however well-intentioned the loan schemes that accompany them, impose a psychological as well as a financial cost, and that cost falls most heavily on those least able to bear it. A gifted school leaver whose parents have never attended university may reasonably balk at the prospect of graduating with a five-figure debt. When such decisions are multiplied across a population, the result is not merely individual disappointment but a systematic squandering of talent.\n\nThe economic case is equally persuasive. Graduates do not keep the benefits of their education to themselves: they staff hospitals, design infrastructure and found businesses, and they contribute disproportionately to the tax base. It is therefore coherent to finance universities through general taxation, in effect asking graduates to repay society through progressive income tax rather than through a fee levied before their earning potential is known.\n\nThe principal objection, that universal provision invites underfunding and declining standards, deserves serious consideration. Yet it is an argument for sustained investment and rigorous accountability, not for restoring a price barrier at the gates.\n\nIn short, free tuition, properly funded, is the fairer and ultimately the more prosperous choice.' },
  ],
  't1-line-cycling': [
    { band: 5, notes: { en: 'Under the 150-word minimum; some key data reported but no clear overview; mechanical listing of numbers.', ar: 'أقل من الحد الأدنى (150 كلمة)؛ بعض البيانات مذكورة لكن لا توجد نظرة عامة واضحة؛ سرد آلي للأرقام.' }, text: 'The graph show the percentage of people who go to work by bicycle in Amsterdam, Copenhagen and London from 2000 to 2020.\n\nIn 2000 Amsterdam was 28%, Copenhagen was 20% and London was 2%. In 2005 Amsterdam was 30% and Copenhagen was 24% and London was 3%. In 2010 Amsterdam was 31%, Copenhagen 29% and London 4%. In 2015 Amsterdam and Copenhagen was 33% and London was 5%. In 2020 Amsterdam was 36%, Copenhagen was 35% and London was 7%.\n\nAll cities go up.' },
    { band: 6, notes: { en: 'Overview present; main trends covered with data, though comparisons are limited.', ar: 'توجد نظرة عامة وتغطية للاتجاهات الرئيسية بالأرقام، لكن المقارنات محدودة.' }, text: 'The line graph illustrates the proportion of commuters who cycled to work in Amsterdam, Copenhagen and London over a twenty-year period from 2000.\n\nOverall, cycling became more popular in all three cities, but it was much more common in Amsterdam and Copenhagen than in London.\n\nIn 2000, 28% of commuters in Amsterdam travelled by bicycle, compared with 20% in Copenhagen. The figure for Amsterdam rose steadily to 36% in 2020. Copenhagen increased more quickly, reaching 33% in 2015, the same as Amsterdam, and 35% in 2020.\n\nIn London, by contrast, only 2% of people cycled to work in 2000. This number grew slowly and reached 7% at the end of the period, which was still far below the other two cities.' },
    { band: 7, notes: { en: 'Clear overview; key features selected and compared; varied trend language.', ar: 'نظرة عامة واضحة، واختيار ومقارنة للسمات الرئيسية، ولغة متنوعة لوصف الاتجاهات.' }, text: 'The line graph compares the percentage of commuters who cycled to work in Amsterdam, Copenhagen and London between 2000 and 2020.\n\nOverall, cycling grew in popularity in all three cities. Amsterdam had the highest rate for most of the period, while Copenhagen saw the most rapid growth, and London remained far behind both.\n\nAt the start of the period, 28% of Amsterdam\'s commuters cycled, eight percentage points more than in Copenhagen. Amsterdam\'s figure rose gradually throughout the two decades, ending at 36%. Copenhagen, however, climbed much more sharply, from 20% to 29% in the first ten years, drew level with Amsterdam at 33% in 2015, and finished just one point lower at 35%.\n\nLondon presents a very different picture. Only 2% of commuters cycled in 2000, and although this proportion more than tripled, it reached just 7% by 2020, roughly a fifth of the rate in the other two cities.' },
    { band: 8, notes: { en: 'Well-selected features, precise comparisons, sophisticated control of trend language.', ar: 'سمات مختارة بعناية، ومقارنات دقيقة، وتحكم متقدم في لغة الاتجاهات.' }, text: 'The graph charts the share of commuters cycling to work in three European capitals over the two decades from 2000.\n\nThe most striking feature is the gap between the two Scandinavian-style cycling cities and London: while cycling became more widespread everywhere, it remained a minority choice in the British capital. It is also notable that Copenhagen almost closed its initial gap with Amsterdam.\n\nAmsterdam began the period as the leading cycling city, with 28% of commuters travelling by bike, and enjoyed steady, if modest, growth to 36% by 2020. Copenhagen started from a lower base of 20% but rose far more steeply, gaining nine percentage points in the first decade alone. It matched Amsterdam at 33% in 2015 before finishing marginally behind, at 35%.\n\nLondon\'s cyclists, meanwhile, accounted for a mere 2% of commuters in 2000. Although this figure more than tripled over the period, the 7% recorded in 2020 was still only around one fifth of the levels seen in the other cities.' },
    { band: 9, notes: { en: 'Fully satisfies all requirements; clearly presented, highly selective, effortless precision.', ar: 'تلبية كاملة لكل المتطلبات بعرض واضح وانتقاء دقيق للمعلومات ودقة لغوية سلسة.' }, text: 'The line graph tracks the proportion of commuters who cycled to work in Amsterdam, Copenhagen and London at five-year intervals between 2000 and 2020.\n\nIn broad terms, cycling gained ground in all three cities, yet the scale of change differed markedly: Copenhagen converged on Amsterdam, which led throughout, whereas London, despite proportional growth, remained an outlier.\n\nAmsterdam\'s share of cycling commuters edged up from 28% to 36% over the period, an increase of eight percentage points that was spread fairly evenly across the two decades. Copenhagen\'s trajectory was considerably steeper. Starting eight points behind Amsterdam, at 20%, it accelerated to 29% by 2010 and drew level at 33% five years later, ending the period just a single point short of its rival.\n\nIn London, cycling was negligible in 2000, at 2% of commuters. The figure rose every five years to reach 7% by 2020, more than a threefold rise in relative terms, but in absolute terms it still lagged almost 30 points behind the two continental cities.' },
  ],
}
