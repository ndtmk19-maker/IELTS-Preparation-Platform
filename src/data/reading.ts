import type { ReadingPassage } from '../lib/types'
import { g, q, TFNG, YNNG } from './build'

// All passages are original texts written for this platform. Facts are framed generally;
// figures are illustrative and the questions depend only on what the passage states.

export const P1: ReadingPassage = {
  id: 'r-bees',
  title: 'Rooftop Bees and the City',
  topic: 'Environment',
  level: 1,
  glossary: ['enthusiasts', 'embankments', 'pesticides', 'colonies', 'domesticated', 'pollinators', 'solitary', 'density', 'transmission', 'native'],
  paragraphs: [
    { label: 'A', text: 'For most of the twentieth century, beekeeping was regarded as a rural occupation, practised by farmers and a small number of enthusiasts in the countryside. Since the early 2000s, however, hives have appeared on the roofs of office blocks, hotels and schools in cities such as London, Paris and Toronto. In Paris alone, the number of registered hives rose from roughly 300 in 2010 to more than 2,000 a decade later. Supporters describe this trend as a simple way for city dwellers to reconnect with nature, while critics warn that it may be creating new problems.' },
    { label: 'B', text: 'One reason for the popularity of urban beekeeping is that cities can be surprisingly good places for bees. Parks, gardens, railway embankments and street trees provide a wide variety of flowering plants, and these plants are often treated with fewer pesticides than crops on intensive farms. Because urban areas are generally warmer than the surrounding countryside, flowers in cities also tend to bloom earlier in spring and continue later into autumn. As a result, city honey is frequently more varied in flavour than honey produced in a single agricultural landscape.' },
    { label: 'C', text: 'Many companies have adopted hives as part of their environmental programmes. A rooftop hive is relatively cheap to install, and the honey can be given to employees or clients as a gift. For some businesses, the main attraction is publicity: a photograph of staff in protective suits is an effective way of signalling concern for the environment. Professional beekeepers are usually hired to manage the colonies, so the employees themselves rarely need any specialist knowledge.' },
    { label: 'D', text: 'Ecologists, however, have begun to question whether more honeybees in cities is actually beneficial. The honeybee is just one of around 20,000 bee species worldwide, and it is a domesticated animal rather than a threatened wild species. Most of the decline in pollinators that has worried scientists concerns wild bees, such as bumblebees and solitary bees, many of which nest in the ground or in hollow stems. A study carried out in Paris found that the number of wild pollinators visiting flowers fell in areas where the density of honeybee hives was highest. The researchers concluded that the two groups compete for the same limited supply of nectar and pollen.' },
    { label: 'E', text: 'Disease is a further concern. When hives are placed close together, infections such as the varroa mite can spread more easily between colonies, and there is some evidence that viruses carried by honeybees can be passed to wild species through shared flowers. Nevertheless, the extent of this transmission in cities has not yet been measured precisely.' },
    { label: 'F', text: "In response, several city authorities have changed their approach. Rather than encouraging new hives, they now advise residents to plant a mix of native flowers, leave areas of grass uncut and install 'bee hotels' for solitary species. Some experts suggest that the number of hives in a district should be limited to match the amount of available food. As one researcher put it, 'If you want to help bees, start with flowers, not with boxes.'" },
  ],
  groups: [
    g('p1g1', 'tfng', 'Questions 1–5. Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, NOT GIVEN if there is no information on this.', [
      q(1, 'tfng', 'Beekeeping was once mainly associated with the countryside.', 'TRUE', 'beekeeping was regarded as a rural occupation', '"Regarded as a rural occupation" means people saw it as a countryside activity, so the statement matches.', 'عبارة «كان يُنظر إليها كمهنة ريفية» تعني أن تربية النحل ارتبطت بالريف، لذا العبارة صحيحة (TRUE).', { options: TFNG, paraphrase: 'rural occupation → associated with the countryside' }),
      q(2, 'tfng', 'The number of hives in Paris increased more than sixfold between 2010 and 2020.', 'TRUE', 'rose from roughly 300 in 2010 to more than 2,000 a decade later', 'From about 300 to over 2,000 is more than six times (6 × 300 = 1,800). "A decade later" = 2020.', 'من حوالي 300 إلى أكثر من 2000 خلية يعني زيادة تتجاوز ستة أضعاف (6 × 300 = 1800)، و«بعد عقد» تعني عام 2020. الحساب البسيط ضروري هنا.', { options: TFNG, paraphrase: 'a decade later → 2020; 300 → 2,000+ = more than sixfold', distractor: 'Some learners choose NOT GIVEN because "sixfold" is not written; you must calculate.' }),
      q(3, 'tfng', 'Plants in cities usually receive more chemical treatment than farm crops.', 'FALSE', 'treated with fewer pesticides than crops on intensive farms', 'The passage says city plants get FEWER pesticides, which is the opposite of "more chemical treatment".', 'النص يقول إن نباتات المدن تُعالج بمبيدات «أقل»، وهذا عكس ما تقوله العبارة («أكثر»)، لذا الإجابة FALSE.', { options: TFNG, paraphrase: 'chemical treatment = pesticides; more ≠ fewer' }),
      q(4, 'tfng', 'Honey from London has won more awards than honey from Paris.', 'NOT GIVEN', 'city honey is frequently more varied in flavour', 'The passage compares city honey with farm honey by flavour, but says nothing about awards or about London versus Paris.', 'يقارن النص عسل المدن بعسل المزارع من حيث النكهة فقط، ولا يذكر أي جوائز ولا مقارنة بين لندن وباريس، لذا الإجابة NOT GIVEN.', { options: TFNG, distractor: 'London and Paris are both mentioned in paragraph A, which tempts learners to answer TRUE or FALSE.' }),
      q(5, 'tfng', 'Employees at companies with rooftop hives usually look after the bees themselves.', 'FALSE', 'Professional beekeepers are usually hired to manage the colonies', 'Professionals are hired, so employees do NOT usually look after the bees.', 'الشركات توظّف نحّالين محترفين لإدارة الخلايا، إذن الموظفون لا يعتنون بالنحل بأنفسهم، والعبارة تناقض النص.', { options: TFNG, paraphrase: 'look after the bees = manage the colonies' }),
    ]),
    g('p1g2', 'sentence', 'Questions 6–9. Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.', [
      q(6, 'sentence', 'Flowers in cities bloom for a longer period because urban areas are ______ than the countryside.', 'warmer', 'urban areas are generally warmer than the surrounding countryside', 'The cause of the longer flowering season is temperature: cities are "warmer".', 'سبب طول موسم الإزهار هو أن المناطق الحضرية «أدفأ» (warmer) من الريف المحيط بها.', { paraphrase: 'bloom earlier … continue later → bloom for a longer period' }),
      q(7, 'sentence', 'For some companies, the main benefit of keeping bees is ______.', 'publicity', 'the main attraction is publicity', '"Main attraction" is paraphrased as "main benefit".', 'عبارة «الجاذبية الرئيسية» أُعيدت صياغتها إلى «الفائدة الرئيسية»، والكلمة المطلوبة publicity أي الدعاية.', { paraphrase: 'main attraction → main benefit' }),
      q(8, 'sentence', 'The honeybee is a ______ animal, not an endangered wild species.', 'domesticated', 'it is a domesticated animal rather than a threatened wild species', '"Threatened" is paraphrased as "endangered"; the missing adjective is "domesticated".', 'كلمة threatened أصبحت endangered في السؤال، والصفة الناقصة هي domesticated أي «مُستأنَس».', { paraphrase: 'threatened → endangered; rather than → not' }),
      q(9, 'sentence', 'Many wild bees nest in the ground or in ______.', 'hollow stems', 'nest in the ground or in hollow stems', 'The exact two-word phrase is "hollow stems". "Stems" alone loses meaning but would also be marked wrong if the key needs both words.', 'العبارة المطلوبة كلمتان: hollow stems أي «السيقان المجوفة». انتبه لحد الكلمات المسموح (كلمتان كحد أقصى).', {}),
    ], { wordLimit: 2 }),
    g('p1g3', 'mcq', 'Questions 10–13. Choose the correct letter, A, B, C or D.', [
      q(10, 'mcq', 'What did the study in Paris find?', 'B', 'the number of wild pollinators visiting flowers fell in areas where the density of honeybee hives was highest', 'More hives → fewer wild pollinators. Option B paraphrases this. D contradicts it; A and C are not mentioned.', 'كلما زادت كثافة خلايا نحل العسل قلّ عدد الملقحات البرية. الخيار B يعيد صياغة ذلك، أما D فيناقضه، وA وC غير مذكورين.', { options: ['Honeybees produce less honey in crowded areas.', 'Wild pollinators were fewer where hives were densest.', 'Wild bees prefer urban parks to farmland.', 'Hive density had no effect on other insects.'], paraphrase: 'density … was highest → densest; fell → were fewer' }),
      q(11, 'mcq', 'According to paragraph E, the spread of viruses from honeybees to wild bees in cities', 'C', 'the extent of this transmission in cities has not yet been measured precisely', '"Not yet been measured precisely" = has not been accurately measured. A overstates the evidence ("some evidence").', '«لم يُقَس بدقة بعد» تساوي «لم يُقَس بشكل دقيق». الخيار A مبالغ فيه لأن النص يقول «بعض الأدلة» فقط.', { options: ['has been proven to be widespread.', 'only occurs through varroa mites.', 'has not been accurately measured.', 'is impossible through shared flowers.'], distractor: 'A: the text only says "some evidence", not proof.' }),
      q(12, 'mcq', 'What do some city authorities now recommend?', 'B', "plant a mix of native flowers, leave areas of grass uncut and install 'bee hotels' for solitary species", 'Flowers and uncut grass = food; bee hotels = nesting sites. Option B summarises both.', 'الزهور والعشب غير المقصوص توفر الغذاء، و«فنادق النحل» توفر أماكن التعشيش؛ الخيار B يلخّص الأمرين.', { options: ['Banning all hives in residential areas.', 'Providing food and nesting sites for wild bees.', 'Moving hives back to the countryside.', 'Training residents to become beekeepers.'], distractor: 'A: experts suggest limiting hives, not banning them.' }),
      q(13, 'mcq', 'The researcher quoted at the end of the passage believes that', 'B', 'start with flowers, not with boxes', '"Boxes" means hives. The researcher says helping bees should start with flowers.', 'كلمة boxes تعني الخلايا. الباحث يقول إن مساعدة النحل تبدأ بزراعة الزهور لا بتركيب الخلايا.', { options: ['boxes for bees are too expensive.', 'planting flowers is the best starting point.', 'honeybees should be removed from cities.', 'bee hotels are ineffective.'] }),
    ]),
  ],
}

export const P2: ReadingPassage = {
  id: 'r-fourday',
  title: 'Is the Four-Day Week the Future of Work?',
  topic: 'Business',
  level: 2,
  glossary: ['prediction', 'pilot', 'revenue', 'well-being', 'output', 'unproductive', 'uninterrupted', 'resentment', 'compressed', 'fatigue', 'universal'],
  paragraphs: [
    { label: 'A', text: 'The idea that people should work fewer hours is hardly new. In 1930 the economist John Maynard Keynes predicted that, thanks to technological progress, his grandchildren would work around fifteen hours a week. That prediction has not come true, but the past decade has seen a growing number of organisations experiment with a four-day week, in which staff work around 32 hours for the same pay. Trials have taken place in Iceland, the United Kingdom, Spain and New Zealand, among other countries.' },
    { label: 'B', text: 'The results of these trials have generally been positive. In a large British pilot involving around 60 companies, most participants reported lower levels of stress and fewer days lost to illness, and the majority of firms chose to continue with the shorter week after the trial ended. Revenue at the participating companies remained broadly stable over the six-month period. In my view, these findings deserve to be taken seriously, but they should not be read as proof that the model will work everywhere.' },
    { label: 'C', text: 'One reason for caution is the nature of the organisations that volunteered. Companies that sign up for such trials tend to be relatively small, office-based and already interested in employee well-being. It is far from clear that a hospital, a factory or a school could reduce working hours without hiring additional staff, since in these settings output depends directly on the number of hours that people are physically present.' },
    { label: 'D', text: "Supporters argue that shorter weeks force managers to remove unproductive activities. Several firms in the British trial reported cutting the length of meetings, reducing internal email and introducing periods of uninterrupted 'focus time'. I believe this is the most valuable lesson of the experiments: many organisations waste a considerable amount of time on routines that add little value, regardless of how many days their employees work." },
    { label: 'E', text: 'There are also questions about fairness. When some employees in a company move to a four-day week while others cannot, resentment may develop. Moreover, a compressed schedule, in which people work the same number of hours in four longer days, is sometimes presented as a four-day week, although it offers few of the benefits reported in genuine reduced-hours trials. Long days can increase fatigue and make it harder for parents to manage childcare.' },
    { label: 'F', text: 'Governments are now considering whether to support the idea. Spain has offered funding to small firms that reduce hours, while other countries have preferred to leave decisions to employers and unions. Ultimately, I would argue that the four-day week should be viewed as one tool among many for improving working life, rather than a universal solution.' },
  ],
  groups: [
    g('p2g1', 'heading', 'Questions 14–19. The passage has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.', [
      q(14, 'heading', 'Paragraph A', 'iii', 'experiment with a four-day week', 'A moves from Keynes\'s 1930 prediction to recent trials: "an old prediction and recent experiments". viii is a trap: technology is mentioned only as Keynes\'s reason.', 'الفقرة A تنتقل من توقع كينز عام 1930 إلى التجارب الحديثة، لذا العنوان iii. العنوان viii فخ لأن التكنولوجيا ذُكرت فقط كسبب في توقع كينز.', { distractor: 'viii – "technological progress" appears, but no workers are replaced.' }),
      q(15, 'heading', 'Paragraph B', 'vi', 'The results of these trials have generally been positive', 'The paragraph reports positive results from a large British pilot.', 'الفقرة تعرض نتائج إيجابية لتجربة بريطانية كبيرة، لذا العنوان vi.', { distractor: 'ix – firms continued the shorter week; nothing is said about employees refusing to return.' }),
      q(16, 'heading', 'Paragraph C', 'v', 'One reason for caution is the nature of the organisations that volunteered', 'The main idea is that volunteer companies were small and office-based, so not typical.', 'الفكرة الرئيسية أن الشركات المتطوعة صغيرة ومكتبية، أي ليست ممثِّلة لكل المؤسسات، لذا العنوان v.', { distractor: 'vii – hiring staff is a supporting detail, not the main idea.' }),
      q(17, 'heading', 'Paragraph D', 'i', 'shorter weeks force managers to remove unproductive activities', 'Cutting meetings and email = eliminating wasted time.', 'تقليص الاجتماعات والبريد الداخلي يعني التخلص من الوقت الضائع، لذا العنوان i.', {}),
      q(18, 'heading', 'Paragraph E', 'viii', 'There are also questions about fairness', 'E covers fairness between employees and compressed schedules wrongly called four-day weeks: unequal treatment and misleading labels.', 'الفقرة E تتناول العدالة بين الموظفين وتسمية الجداول المضغوطة خطأً بأسبوع الأربعة أيام، لذا العنوان viii.', {}),
      q(19, 'heading', 'Paragraph F', 'ii', 'Governments are now considering whether to support the idea', 'F discusses government support and funding: the role of the state.', 'الفقرة F تناقش دعم الحكومات وتمويلها، أي دور الدولة، لذا العنوان ii.', {}),
    ], {
      options: [
        { key: 'i', text: 'Eliminating wasted time' },
        { key: 'ii', text: 'The role of the state' },
        { key: 'iii', text: 'An old prediction and recent experiments' },
        { key: 'iv', text: 'Technology that replaced human workers' },
        { key: 'v', text: 'Why the participants may not be typical' },
        { key: 'vi', text: 'Encouraging outcomes from a national pilot' },
        { key: 'vii', text: 'The cost of hiring additional staff' },
        { key: 'viii', text: 'Risks of unequal treatment and misleading labels' },
        { key: 'ix', text: 'Employees who refused to return to five days' },
      ],
    }),
    g('p2g2', 'ynng', 'Questions 20–23. Do the following statements agree with the claims of the writer? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, NOT GIVEN if it is impossible to say what the writer thinks about this.', [
      q(20, 'ynng', 'The trial results show that the four-day week will succeed in every type of organisation.', 'NO', 'they should not be read as proof that the model will work everywhere', 'The writer explicitly warns against assuming it works everywhere.', 'الكاتب يحذّر صراحة من اعتبار النتائج دليلاً على نجاح النموذج في كل مكان، لذا الإجابة NO.', { options: YNNG, paraphrase: 'work everywhere → succeed in every type of organisation' }),
      q(21, 'ynng', 'The most useful finding of the trials is that many organisations waste time.', 'YES', 'I believe this is the most valuable lesson of the experiments', '"I believe … most valuable lesson" signals the writer\'s opinion and matches the statement.', 'عبارة «أعتقد أن هذا هو الدرس الأكثر قيمة» تعبّر عن رأي الكاتب وتطابق العبارة، لذا YES.', { options: YNNG, paraphrase: 'most valuable lesson → most useful finding' }),
      q(22, 'ynng', 'Compressed schedules provide the same benefits as genuine reduced-hours trials.', 'NO', 'it offers few of the benefits reported in genuine reduced-hours trials', '"Few of the benefits" contradicts "the same benefits".', '«القليل من الفوائد» يناقض «الفوائد نفسها»، لذا NO.', { options: YNNG }),
      q(23, 'ynng', 'Governments should pay companies to introduce shorter weeks.', 'NOT GIVEN', 'Spain has offered funding to small firms that reduce hours', 'The writer reports what Spain did but never says whether governments SHOULD fund companies.', 'الكاتب يذكر ما فعلته إسبانيا كحقيقة فقط، لكنه لا يقول رأيه في ما إذا كان على الحكومات أن تموّل الشركات، لذا NOT GIVEN.', { options: YNNG, distractor: 'A fact reported by the writer is not the same as the writer\'s opinion.' }),
    ]),
    g('p2g3', 'summary', 'Questions 24–26. Complete the summary using the list of words, A–G, below.', [
      q(24, 'summary', 'In the British pilot, staff reported less ______ and took fewer sick days.', 'A', 'most participants reported lower levels of stress', '"Lower levels of stress" → "less stress".', '«مستويات أقل من التوتر» تعني «توتر أقل»، والكلمة stress هي الخيار A.', {}),
      q(25, 'summary', 'Company ______ stayed roughly the same.', 'B', 'Revenue at the participating companies remained broadly stable', '"Remained broadly stable" → "stayed roughly the same"; the noun is revenue.', '«ظلت مستقرة إلى حد كبير» = «بقيت تقريباً كما هي»، والاسم هو الإيرادات revenue (B).', {}),
      q(26, 'summary', 'However, the firms that took part were mostly small and ______.', 'C', 'tend to be relatively small, office-based', 'The companies were small and office-based. F (factories) is a trap: factories are given as places where the model may NOT work.', 'الشركات كانت صغيرة ومكتبية (office-based). الخيار F فخ: المصانع ذُكرت كأماكن قد لا ينجح فيها النموذج.', { distractor: 'F – factories are mentioned as a contrast.' }),
    ], {
      options: [
        { key: 'A', text: 'stress' }, { key: 'B', text: 'revenue' }, { key: 'C', text: 'office-based' }, { key: 'D', text: 'meetings' },
        { key: 'E', text: 'funding' }, { key: 'F', text: 'factories' }, { key: 'G', text: 'overtime' },
      ],
    }),
  ],
}

export const P3: ReadingPassage = {
  id: 'r-rings',
  title: 'Reading the Past in Tree Rings',
  topic: 'Science & History',
  level: 3,
  glossary: ['temperate', 'cross-section', 'dendrochronology', 'distinctive', 'chronology', 'discipline', 'refine', 'radiocarbon', 'famine', 'coincided', 'irregularities', 'resolution'],
  paragraphs: [
    { label: 'A', text: "Every year, a tree growing in a temperate climate adds a new layer of wood beneath its bark. In spring, when water is plentiful, the tree produces large, pale cells; later in the season the cells become smaller and darker. Together these form a single annual ring, and by counting the rings in a cross-section it is possible to determine the age of the tree with considerable accuracy. The science of dating events through tree rings, known as dendrochronology, was developed in the early twentieth century by the American astronomer Andrew Ellicott Douglass, who originally hoped to find evidence that cycles of sunspot activity influenced the Earth's climate." },
    { label: 'B', text: 'Douglass soon realised that the width of each ring carried information. In dry years, trees grow slowly and produce narrow rings; in wet years, the rings are wider. Because all the trees in a region experience the same weather, they share a distinctive pattern of wide and narrow rings, rather like a barcode. By matching the pattern in a living tree with the pattern in older timber, such as beams from historic buildings, researchers can extend a chronology back far beyond the lifetime of any single tree. This technique, called cross-dating, is the foundation of the discipline.' },
    { label: 'C', text: 'Archaeologists were among the first to benefit. In the 1920s, Douglass used cross-dating to establish the construction dates of ancient settlements in the south-west of the United States, which had previously been the subject of guesswork. In Europe, the German researcher Bernd Becker spent decades assembling oak and pine samples preserved in river gravels, and his work contributed to a continuous chronology stretching back more than 12,000 years. Such long records allow scientists to check and refine radiocarbon dates, which can otherwise be misleading because the amount of carbon-14 in the atmosphere has varied over time.' },
    { label: 'D', text: "Tree rings also record dramatic events. A volcanic eruption can throw so much ash into the atmosphere that summers become unusually cold, leaving a thin, damaged ring in trees across the Northern Hemisphere. The British scientist Mike Baillie argued that several such 'frost rings' could be linked to periods of famine and social disruption described in historical documents, although he acknowledged that the connection was sometimes difficult to prove. More recently, the Swiss researcher Ulf Büntgen and his colleagues combined ring data from the Alps and the Altai mountains to reconstruct summer temperatures over two thousand years, identifying a cold period in the sixth century that coincided with major political changes." },
    { label: 'E', text: 'The method is not without limitations. Trees in tropical regions, where seasons are less distinct, often do not form clear annual rings. In addition, a ring can occasionally be missing altogether in a very dry year, or a tree may produce two rings in a single season if growth stops and starts again. For this reason, dendrochronologists never rely on a single sample; they compare dozens of trees to identify and correct such irregularities.' },
    { label: 'F', text: 'Today, the field is growing rapidly. Laboratories use high-resolution scanners to measure ring widths to within a hundredth of a millimetre, and chemical analysis of the wood can reveal information about rainfall and even the source of the water a tree absorbed. Climate scientists now treat tree-ring records as one of the most reliable sources of information about temperatures before the invention of the thermometer.' },
  ],
  groups: [
    g('p3g1', 'matchFeature', 'Questions 27–30. Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A–D.', [
      q(27, 'matchFeature', 'linked unusual rings to food shortages recorded in written sources', 'C', "'frost rings' could be linked to periods of famine and social disruption described in historical documents", 'famine = food shortages; historical documents = written sources → Mike Baillie.', 'famine تعني المجاعة أي نقص الغذاء، وhistorical documents تعني المصادر المكتوبة، والباحث هو Mike Baillie (C).', { paraphrase: 'famine → food shortages; historical documents → written sources' }),
      q(28, 'matchFeature', 'collected wood preserved in river deposits', 'B', 'assembling oak and pine samples preserved in river gravels', 'river gravels = river deposits; assembling samples = collected wood → Bernd Becker.', 'river gravels = رواسب الأنهار، وassembling samples = جمع العينات، والباحث هو Bernd Becker (B).', {}),
      q(29, 'matchFeature', 'initially wanted to study a link between the sun and climate', 'A', "originally hoped to find evidence that cycles of sunspot activity influenced the Earth's climate", 'originally = initially; sunspots relate to the sun → Douglass.', 'originally = في البداية، والبقع الشمسية مرتبطة بالشمس، والباحث هو Douglass (A).', {}),
      q(30, 'matchFeature', 'combined data from two mountain regions', 'D', 'combined ring data from the Alps and the Altai mountains', 'The Alps and the Altai = two mountain regions → Büntgen.', 'جبال الألب وجبال ألتاي منطقتان جبليتان، والباحث هو Ulf Büntgen (D).', {}),
    ], { options: [{ key: 'A', text: 'Andrew Ellicott Douglass' }, { key: 'B', text: 'Bernd Becker' }, { key: 'C', text: 'Mike Baillie' }, { key: 'D', text: 'Ulf Büntgen' }] }),
    g('p3g2', 'sentenceEnding', 'Questions 31–34. Complete each sentence with the correct ending, A–F, below.', [
      q(31, 'sentenceEnding', 'Cross-dating is possible because', 'A', 'they share a distinctive pattern of wide and narrow rings', 'Shared weather → shared ring pattern, which makes matching (cross-dating) possible.', 'الأشجار في المنطقة نفسها تتعرض للطقس نفسه فتشترك في نمط الحلقات، وهذا ما يجعل المطابقة ممكنة.', {}),
      q(32, 'sentenceEnding', 'Long tree-ring chronologies are useful to scientists because', 'B', 'allow scientists to check and refine radiocarbon dates', 'check and refine = correct.', 'check and refine تعني «التحقق والتدقيق» أي تصحيح تواريخ الكربون المشع.', {}),
      q(33, 'sentenceEnding', 'Tropical trees are less useful for dating because', 'C', 'where seasons are less distinct', 'less distinct = not clearly separated.', 'less distinct تعني «أقل وضوحاً»، أي أن الفصول غير منفصلة بوضوح.', {}),
      q(34, 'sentenceEnding', 'Dendrochronologists examine many samples because', 'D', 'a ring can occasionally be missing altogether in a very dry year, or a tree may produce two rings', 'Missing or double rings are irregularities, so many samples are compared.', 'قد تغيب حلقة أو تتكون حلقتان في موسم واحد، لذلك يقارن العلماء عشرات الأشجار.', { distractor: 'E – ash makes summers cold; the text never mentions damage to bark.' }),
    ], {
      options: [
        { key: 'A', text: 'trees in the same region share a similar pattern of rings.' },
        { key: 'B', text: 'they can be used to correct radiocarbon dates.' },
        { key: 'C', text: 'their seasons are not clearly separated.' },
        { key: 'D', text: 'individual trees may have missing or extra rings.' },
        { key: 'E', text: 'volcanic ash damages the bark of most trees.' },
        { key: 'F', text: 'historic buildings were usually made from oak.' },
      ],
    }),
    g('p3g3', 'table', 'Questions 35–37. Complete the table below. Choose ONE WORD ONLY from the passage for each answer.', [
      q(35, 'table', 'Large, pale cells — caused by plentiful ______ in spring', 'water', 'In spring, when water is plentiful', 'Large, pale cells form when water is plentiful.', 'الخلايا الكبيرة الفاتحة تتكون عندما يكون الماء (water) وفيراً في الربيع.', {}),
      q(36, 'table', 'Narrow ring — caused by a ______ year', 'dry', 'In dry years, trees grow slowly and produce narrow rings', 'Dry years produce narrow rings.', 'السنوات الجافة (dry) تُنتج حلقات ضيقة.', {}),
      q(37, 'table', 'Frost ring — caused by a cold summer after a volcanic ______', 'eruption', 'A volcanic eruption can throw so much ash into the atmosphere that summers become unusually cold', 'The cause is a volcanic eruption.', 'السبب هو الثوران البركاني (eruption) الذي يجعل الصيف بارداً.', {}),
    ], { wordLimit: 1, layout: { kind: 'table', title: 'What tree rings reveal', rows: [['Ring feature', 'Cause'], ['Large, pale cells', 'plentiful {{35}} in spring'], ['Narrow ring', 'a {{36}} year'], ['Frost ring', 'cold summer after a volcanic {{37}}']] } }),
    g('p3g4', 'short', 'Questions 38–40. Answer the questions below. Choose NO MORE THAN THREE WORDS from the passage for each answer.', [
      q(38, 'short', 'What did Douglass date in the south-west of the United States?', ['ancient settlements', 'settlements', 'the construction dates'], 'establish the construction dates of ancient settlements', 'He dated ancient settlements.', 'حدّد Douglass تواريخ بناء المستوطنات القديمة (ancient settlements).', {}),
      q(39, 'short', 'What do laboratories now use to measure ring widths?', ['high-resolution scanners', 'scanners'], 'Laboratories use high-resolution scanners to measure ring widths', 'They use high-resolution scanners.', 'تستخدم المختبرات الماسحات الضوئية عالية الدقة (high-resolution scanners).', {}),
      q(40, 'short', 'Before which invention do tree rings provide temperature information?', ['the thermometer', 'thermometer'], 'before the invention of the thermometer', 'The thermometer.', 'قبل اختراع ميزان الحرارة (the thermometer).', {}),
    ], { wordLimit: 3 }),
  ],
}

export const P4: ReadingPassage = {
  id: 'r-glass',
  title: 'How Glass Is Recycled',
  topic: 'Technology',
  level: 2,
  glossary: ['cullet', 'furnace', 'ferrous', 'fragments', 'classification', 'optical', 'molten', 'moulds', 'economical'],
  paragraphs: [
    { label: 'A', text: 'Glass is one of the few packaging materials that can be recycled repeatedly without losing quality. Producing new glass from recycled material, known as cullet, also requires less energy, because cullet melts at a lower temperature than the raw materials of sand, soda ash and limestone. Manufacturers estimate that every ten per cent of cullet added to a furnace reduces energy use by around three per cent.' },
    { label: 'B', text: 'The process begins at collection points, where bottles and jars are often separated by colour. Clear, green and brown glass cannot easily be mixed, as even small amounts of coloured glass will tint a batch of clear glass. At the processing plant, the glass is first passed under powerful magnets, which remove metal lids and other ferrous objects.' },
    { label: 'C', text: 'Next, the glass is crushed into small fragments and passed over a series of screens. Paper labels and light plastics are removed by jets of air, a step known as air classification. Optical sorters then use cameras to detect any remaining pieces of ceramic or stone, which are pushed out of the stream by short bursts of compressed air. Ceramics are a particular problem because they do not melt at the same temperature as glass and can create weak points in new containers.' },
    { label: 'D', text: 'The clean cullet is mixed with raw materials and fed into a furnace heated to about 1,500 degrees Celsius. The molten glass is then cut into portions called gobs, which drop into moulds where air is blown in to form the shape of a bottle. Finally, the new containers are cooled slowly in a special oven, called a lehr, to prevent them from cracking.' },
    { label: 'E', text: 'Despite these advantages, recycling rates vary widely. In some European countries more than 90 per cent of glass containers are collected, while in other regions the figure is below 40 per cent. Transport costs are a major factor: glass is heavy, and where processing plants are far from cities, recycling may not be economical.' },
  ],
  groups: [
    g('p4g1', 'matchInfo', 'Questions 1–3. The passage has five paragraphs, A–E. Which paragraph contains the following information?', [
      q(1, 'matchInfo', 'an explanation of why one kind of contaminant causes weakness', 'C', 'can create weak points in new containers', 'Ceramics (a contaminant) create weak points — paragraph C.', 'السيراميك (مادة ملوِّثة) يسبب نقاط ضعف في العبوات الجديدة، وهذا في الفقرة C.', {}),
      q(2, 'matchInfo', 'a comparison of collection rates in different places', 'E', 'more than 90 per cent of glass containers are collected, while in other regions the figure is below 40 per cent', 'Europe vs other regions — paragraph E.', 'مقارنة بين نسب الجمع في أوروبا ومناطق أخرى، وهذا في الفقرة E.', {}),
      q(3, 'matchInfo', 'a reason why colours are kept apart', 'B', 'even small amounts of coloured glass will tint a batch of clear glass', 'Coloured glass would tint clear glass — paragraph B.', 'الزجاج الملوّن يغيّر لون الزجاج الشفاف، لذلك تُفصل الألوان (الفقرة B).', {}),
    ], { options: ['A', 'B', 'C', 'D', 'E'].map((k) => ({ key: k, text: 'Paragraph ' + k })) }),
    g('p4g2', 'flowchart', 'Questions 4–7. Complete the flowchart below. Choose ONE WORD ONLY from the passage for each answer.', [
      q(4, 'flowchart', 'Magnets remove metal ______ and other ferrous objects', 'lids', 'remove metal lids and other ferrous objects', 'Magnets remove metal lids.', 'المغناطيسات تزيل الأغطية المعدنية (lids).', {}),
      q(5, 'flowchart', 'Glass crushed; labels removed by jets of ______', 'air', 'Paper labels and light plastics are removed by jets of air', 'Labels are removed by jets of air.', 'تُزال الملصقات بواسطة نفثات الهواء (air).', {}),
      q(6, 'flowchart', 'Optical sorters use ______ to detect ceramics', 'cameras', 'Optical sorters then use cameras to detect any remaining pieces of ceramic', 'Optical sorters use cameras.', 'أجهزة الفرز البصري تستخدم الكاميرات (cameras).', {}),
      q(7, 'flowchart', 'Molten glass cut into ______ and blown into moulds', 'gobs', 'cut into portions called gobs', 'The portions are called gobs.', 'تُقطع كتلة الزجاج المنصهر إلى أجزاء تسمى gobs.', {}),
    ], { wordLimit: 1, layout: { kind: 'flow', title: 'From bottle bank to new bottle', rows: [['Glass sorted by colour at collection points'], ['Magnets remove metal {{4}} and other ferrous objects'], ['Glass crushed; labels removed by jets of {{5}}'], ['Optical sorters use {{6}} to detect ceramics'], ['Cullet melted in furnace (≈1,500°C)'], ['Molten glass cut into {{7}} and blown into moulds']] } }),
    g('p4g3', 'diagram', 'Questions 8–10. Label the diagram below. Choose ONE WORD ONLY from the passage for each answer.', [
      q(8, 'diagram', 'Special oven for slow cooling: ______', 'lehr', 'cooled slowly in a special oven, called a lehr', 'The special oven is called a lehr.', 'الفرن الخاص للتبريد البطيء يسمى lehr.', {}),
      q(9, 'diagram', 'Raw materials: sand, soda ash and ______', 'limestone', 'the raw materials of sand, soda ash and limestone', 'The third raw material is limestone.', 'المادة الخام الثالثة هي الحجر الجيري (limestone).', {}),
      q(10, 'diagram', 'Recycled glass, called ______', 'cullet', 'recycled material, known as cullet', 'Recycled glass is known as cullet.', 'الزجاج المعاد تدويره يسمى cullet.', {}),
    ], {
      wordLimit: 1,
      visual: {
        title: 'Glass production line',
        width: 640,
        height: 220,
        shapes: [
          { x: 20, y: 20, w: 150, h: 60, label: 'Raw materials: sand, soda ash, (9)', tone: 'slot' },
          { x: 20, y: 120, w: 150, h: 60, label: 'Recycled glass (10)', tone: 'slot' },
          { x: 230, y: 60, w: 130, h: 90, label: 'Furnace ≈1,500°C', tone: 'fixed' },
          { x: 400, y: 60, w: 90, h: 90, label: 'Moulds', tone: 'fixed' },
          { x: 520, y: 60, w: 100, h: 90, label: 'Slow cooling (8)', tone: 'slot' },
        ],
      },
    }),
    g('p4g4', 'note', 'Questions 11–12. Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer.', [
      q(11, 'note', 'Each 10% of cullet → energy use falls by about ______ %', ['3', 'three'], 'reduces energy use by around three per cent', '"Around three per cent".', 'تنخفض الطاقة بنحو ثلاثة بالمئة (3).', {}),
      q(12, 'note', 'Collection rate in some European countries: over ______ %', ['90', 'ninety'], 'more than 90 per cent of glass containers are collected', '"More than 90 per cent" = over 90%. 40 is the rate in other regions.', '«أكثر من 90 بالمئة» = فوق 90%. الرقم 40 يخص مناطق أخرى (فخ).', { distractor: '40 refers to other regions.' }),
    ], { wordLimit: 1, layout: { kind: 'lines', title: 'Notes: benefits and limits', rows: [['Energy saving: each 10% cullet → about {{11}} % less energy'], ['Some European countries collect over {{12}} % of glass containers']] } }),
  ],
}

export const READING: ReadingPassage[] = [P1, P2, P3, P4]
export const READING_MOCK = [P1, P2, P3] // 13 + 13 + 14 = 40
