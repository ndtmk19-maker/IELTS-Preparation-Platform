import type { ListeningPart, Segment } from '../lib/types'
import { g, q } from './build'

const S = (speaker: string, accent: Segment['accent'], gender: 'f' | 'm', text: string): Segment => ({ speaker, accent, gender, text })

export const L1: ListeningPart = {
  id: 'l-lettings',
  part: 1,
  title: 'Renting a student room',
  context: 'A telephone conversation between a letting agent and a student.',
  scenario: 'Accommodation · telephone conversation',
  segments: [
    S('Laura (agent)', 'en-GB', 'f', 'Good morning, Riverside Student Lettings, Laura speaking. How can I help?'),
    S('Daniel (student)', 'en-AU', 'm', "Hi, I'm calling about a room for next term. I saw your advert online."),
    S('Laura (agent)', 'en-GB', 'f', 'Of course. Let me take a few details first. Could I have your full name?'),
    S('Daniel (student)', 'en-AU', 'm', "Yes, it's Daniel Okafor. That's O-K-A-F-O-R."),
    S('Laura (agent)', 'en-GB', 'f', 'Thank you. And are you currently a student?'),
    S('Daniel (student)', 'en-AU', 'm', "Yes, I'm starting a master's degree in marine biology at the university in September."),
    S('Laura (agent)', 'en-GB', 'f', "Lovely. What's the best phone number to reach you on?"),
    S('Daniel (student)', 'en-AU', 'm', "It's 07743 912 586."),
    S('Laura (agent)', 'en-GB', 'f', '07743 912 586. And when would you like to move in?'),
    S('Daniel (student)', 'en-AU', 'm', 'Ideally on the fifteenth of September. No, sorry, the twelfth, because my course has an induction week.'),
    S('Laura (agent)', 'en-GB', 'f', "The twelfth of September, then. What's your maximum budget per week?"),
    S('Daniel (student)', 'en-AU', 'm', 'I was hoping to pay no more than 160 pounds a week, including bills.'),
    S('Laura (agent)', 'en-GB', 'f', "That's fine. Is there anything else that's important for you?"),
    S('Daniel (student)', 'en-AU', 'm', "I'd really like somewhere quiet, and I need space for a bicycle, because I'll be cycling to the campus."),
    S('Laura (agent)', 'en-GB', 'f', "Storage for a bicycle, noted. Right, I have three properties that might suit you. The first is on Mill Lane. It's a shared house with four other students, and the rent is 145 pounds a week."),
    S('Daniel (student)', 'en-AU', 'm', "What's it like?"),
    S('Laura (agent)', 'en-GB', 'f', 'The rooms are quite large, and it has a garden, although the kitchen is rather small.'),
    S('Daniel (student)', 'en-AU', 'm', 'OK. And the second?'),
    S('Laura (agent)', 'en-GB', 'f', "The second is a studio flat on Harbour Road. It costs 170 pounds, so it's a little over your budget, but you'd have your own kitchen and bathroom."),
    S('Daniel (student)', 'en-AU', 'm', "Hmm, that's more than I wanted to spend."),
    S('Laura (agent)', 'en-GB', 'f', "The third is a room in Park Terrace, at 155 pounds. The main advantage is that it's only a five-minute walk to the science library."),
    S('Daniel (student)', 'en-AU', 'm', 'That sounds ideal. Is there anything I should know?'),
    S('Laura (agent)', 'en-GB', 'f', 'The only drawback is that the building has no lift, and the room is on the top floor.'),
    S('Daniel (student)', 'en-AU', 'm', "I don't mind stairs. Could I arrange a viewing?"),
    S('Laura (agent)', 'en-GB', 'f', "Certainly. I'll send you some times by text message this afternoon."),
  ],
  groups: [
    g('l1g1', 'form', 'Questions 1–6. Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.', [
      q(1, 'form', 'Name: Daniel ______', 'Okafor', "it's Daniel Okafor. That's O-K-A-F-O-R", 'The surname is spelled out letter by letter: O-K-A-F-O-R. Spelling must be exact.', 'يتهجّى المتحدث اسم العائلة حرفاً حرفاً: O-K-A-F-O-R. يجب أن يكون الإملاء صحيحاً تماماً.', {}),
      q(2, 'form', "Course: master's in ______ biology", 'marine', "master's degree in marine biology", 'He studies marine biology.', 'يدرس الأحياء البحرية (marine biology).', {}),
      q(3, 'form', 'Phone: ______', ['07743 912 586', '07743912586'], "It's 07743 912 586", 'Numbers are read in groups; the agent repeats them to confirm.', 'تُقرأ الأرقام في مجموعات، وتكرّرها الموظفة للتأكيد. اكتب الرقم كاملاً.', {}),
      q(4, 'form', 'Move-in date: ______ September', ['12', '12th', 'twelfth', '12th of', 'the twelfth'], 'No, sorry, the twelfth', 'He first says the fifteenth, then corrects himself: the twelfth. Corrections are a classic Part 1 distractor.', 'قال أولاً «الخامس عشر» ثم صحّح نفسه إلى «الثاني عشر». التصحيح الذاتي فخ شائع في القسم الأول.', { distractor: '15th – the speaker changes his mind.' }),
      q(5, 'form', 'Maximum budget: £______ per week', ['160', 'one hundred and sixty'], 'no more than 160 pounds a week', '"No more than 160" = maximum 160.', '«لا يزيد عن 160» يعني الحد الأقصى 160 جنيهاً.', { distractor: '145, 155 and 170 are rents of properties, not his budget.' }),
      q(6, 'form', 'Special requirement: storage for a ______', 'bicycle', 'I need space for a bicycle', 'He needs space for a bicycle.', 'يحتاج مساحة لتخزين دراجة (bicycle).', {}),
    ], { wordLimit: 2, layout: { kind: 'lines', title: 'Riverside Student Lettings — Enquiry form', rows: [['Name: Daniel {{1}}'], ["Course: master's in {{2}} biology"], ['Phone: {{3}}'], ['Move-in date: {{4}} September'], ['Maximum budget: £{{5}} per week'], ['Special requirement: storage for a {{6}}']] } }),
    g('l1g2', 'table', 'Questions 7–10. Complete the table below. Write ONE WORD AND/OR A NUMBER for each answer.', [
      q(7, 'table', 'Mill Lane — feature: has a ______', 'garden', 'it has a garden', 'Mill Lane has a garden but a small kitchen.', 'بيت Mill Lane فيه حديقة (garden) لكن مطبخه صغير.', {}),
      q(8, 'table', 'Harbour Road — rent: £______', ['170', 'one hundred and seventy'], 'It costs 170 pounds', 'The studio costs £170, over his budget.', 'الاستوديو يكلف 170 جنيهاً، وهو أعلى من ميزانيته.', {}),
      q(9, 'table', 'Park Terrace — five minutes from the science ______', 'library', 'a five-minute walk to the science library', 'Close to the science library.', 'قريب من مكتبة العلوم (library).', {}),
      q(10, 'table', 'Park Terrace — disadvantage: no ______', 'lift', 'the building has no lift', '"Drawback" signals the disadvantage: no lift.', 'كلمة drawback تشير إلى العيب: لا يوجد مصعد (lift).', { paraphrase: 'drawback → disadvantage' }),
    ], { wordLimit: 2, layout: { kind: 'table', title: 'Properties', rows: [['Address', 'Rent', 'Notes'], ['Mill Lane', '£145', 'has a {{7}}; small kitchen'], ['Harbour Road', '£{{8}}', 'own kitchen and bathroom'], ['Park Terrace', '£155', 'five minutes from the science {{9}}; no {{10}}']] } }),
  ],
}

const MAP = {
  title: 'Greenfield Community Centre — ground floor',
  width: 420,
  height: 380,
  shapes: [
    { x: 110, y: 10, w: 200, h: 70, label: 'Sports hall', tone: 'fixed' as const },
    { x: 175, y: 80, w: 70, h: 260, label: 'Corridor', tone: 'fixed' as const },
    { x: 20, y: 270, w: 150, h: 70, letter: 'A', tone: 'slot' as const },
    { x: 20, y: 180, w: 150, h: 80, letter: 'B', tone: 'slot' as const },
    { x: 20, y: 90, w: 150, h: 80, letter: 'C', tone: 'slot' as const },
    { x: 250, y: 270, w: 150, h: 70, letter: 'D', tone: 'slot' as const },
    { x: 250, y: 180, w: 150, h: 80, letter: 'E', tone: 'slot' as const },
    { x: 250, y: 90, w: 150, h: 80, letter: 'F', tone: 'slot' as const },
    { x: 20, y: 10, w: 80, h: 70, letter: 'G', tone: 'slot' as const },
    { x: 175, y: 345, w: 70, h: 28, label: 'Entrance', tone: 'fixed' as const },
  ],
}

export const L2: ListeningPart = {
  id: 'l-community',
  part: 2,
  title: 'A community centre tour',
  context: 'A centre manager welcomes visitors and describes facilities and programmes.',
  scenario: 'Everyday social context · monologue',
  segments: [
    S('Mark (manager)', 'en-NZ', 'm', "Good evening everyone, and welcome to the newly renovated Greenfield Community Centre. My name's Mark, and I'm the centre manager. Before you look around, I'd like to explain where everything is, and then tell you about some of our programmes."),
    S('Mark (manager)', 'en-NZ', 'm', "If you look at the plan I've given you, you'll see that we're standing in the main entrance, at the bottom of the plan. Directly ahead of you, at the far end of the corridor, is the sports hall, which is the largest room in the building."),
    S('Mark (manager)', 'en-NZ', 'm', 'On your left as you come in, the first room is the café. It used to be the reception, but we moved the reception desk to the opposite side, so the reception is now immediately on your right as you enter.'),
    S('Mark (manager)', 'en-NZ', 'm', "Next to the café, further along on the left, you'll find the library. It's a small collection, but it has computers that are free for members to use."),
    S('Mark (manager)', 'en-NZ', 'm', 'Opposite the library, on the right-hand side of the corridor, is the art studio. It has big windows, so it gets plenty of natural light.'),
    S('Mark (manager)', 'en-NZ', 'm', "And finally, the room between the art studio and the sports hall, also on the right, is the children's playroom, which has a separate door to the garden."),
    S('Mark (manager)', 'en-NZ', 'm', 'Now, let me tell you about our programmes. Our most popular class is the evening pottery course, which fills up within days, so book early. Yoga is on Tuesday and Thursday mornings. Actually, I should correct that: we have moved it to Wednesday and Friday mornings because the hall was needed for a school group.'),
    S('Mark (manager)', 'en-NZ', 'm', 'Membership costs forty dollars a year for adults, but students and people over sixty-five pay half that, twenty dollars.'),
    S('Mark (manager)', 'en-NZ', 'm', 'For parking, the car park at the back is reserved for staff and people with disabilities, so we ask visitors to use the public car park on Station Street, which is free after six p.m.'),
    S('Mark (manager)', 'en-NZ', 'm', "We're also looking for volunteers. What we need most at the moment is people to help in the garden; we've got enough help in the café for now."),
    S('Mark (manager)', 'en-NZ', 'm', 'Finally, the centre will hold an open day on the first Saturday in November, with free taster sessions in all our classes.'),
  ],
  groups: [
    g('l2g1', 'map', 'Questions 11–15. Label the plan below. Write the correct letter, A–G, next to Questions 11–15.', [
      q(11, 'map', 'Café', 'A', 'On your left as you come in, the first room is the café', 'Left side, first room from the entrance → A.', 'على اليسار عند الدخول، أول غرفة هي المقهى ← الحرف A.', {}),
      q(12, 'map', 'Reception', 'D', 'the reception is now immediately on your right as you enter', 'It USED to be where the café is; it is now on the right, first room → D.', 'كان الاستقبال سابقاً مكان المقهى، والآن هو على اليمين مباشرة ← D. انتبه لكلمة used to.', { distractor: 'A – the reception used to be there.' }),
      q(13, 'map', 'Library', 'B', "Next to the café, further along on the left, you'll find the library", 'Next to the café, further along on the left → B.', 'بجانب المقهى وأبعد قليلاً على اليسار ← B.', {}),
      q(14, 'map', 'Art studio', 'E', 'Opposite the library, on the right-hand side of the corridor, is the art studio', 'Opposite B on the right → E.', 'مقابل المكتبة على الجانب الأيمن ← E.', {}),
      q(15, 'map', "Children's playroom", 'F', "the room between the art studio and the sports hall, also on the right, is the children's playroom", 'Between E and the sports hall, right side → F.', 'بين مرسم الفن والصالة الرياضية على اليمين ← F.', {}),
    ], { options: ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((k) => ({ key: k, text: k })), visual: MAP }),
    g('l2g2', 'mcq', 'Questions 16–20. Choose the correct letter, A, B or C.', [
      q(16, 'mcq', 'Which class is the most popular?', 'B', 'Our most popular class is the evening pottery course', 'He names pottery directly.', 'يذكر المتحدث صراحةً أن صف الفخار هو الأكثر شعبية.', { options: ['yoga', 'pottery', 'painting'] }),
      q(17, 'mcq', 'Yoga classes are now held on', 'B', 'we have moved it to Wednesday and Friday mornings', 'He corrects himself: Tuesday/Thursday was the old schedule.', 'يصحّح المتحدث نفسه: الثلاثاء والخميس هو الموعد القديم، والجديد الأربعاء والجمعة صباحاً.', { options: ['Tuesday and Thursday mornings.', 'Wednesday and Friday mornings.', 'Wednesday and Friday evenings.'], distractor: 'A – the old timetable.' }),
      q(18, 'mcq', 'How much does annual membership cost for students?', 'A', 'students and people over sixty-five pay half that, twenty dollars', 'Half of $40 = $20. "65" is an age, not a price.', 'نصف 40 دولاراً = 20 دولاراً. الرقم 65 عمر وليس سعراً (فخ).', { options: ['$20', '$40', '$65'] }),
      q(19, 'mcq', 'Where should visitors park?', 'B', 'use the public car park on Station Street', 'The back car park is reserved for staff, so visitors use Station Street.', 'موقف السيارات الخلفي مخصص للموظفين، لذا يستخدم الزوار موقف Station Street.', { options: ['behind the centre', 'on Station Street', 'in the school car park'] }),
      q(20, 'mcq', 'Volunteers are most needed', 'B', 'What we need most at the moment is people to help in the garden', 'The garden; the café already has enough help.', 'الحاجة الأكبر في الحديقة؛ أما المقهى فلديه مساعدة كافية.', { options: ['in the café.', 'in the garden.', 'at reception.'] }),
    ]),
  ],
}

export const L3: ListeningPart = {
  id: 'l-foodwaste',
  part: 3,
  title: 'Planning a research project',
  context: 'Two students discuss their research project on food waste with their tutor.',
  scenario: 'Academic discussion · three speakers',
  segments: [
    S('Dr Hayes (tutor)', 'en-GB', 'f', "So, Priya and Tom, you've chosen food waste in the campus cafeterias for your project. Have you decided how to collect your data?"),
    S('Priya', 'en-GB', 'f', "We've discussed five methods. The first was a survey of students. It's quick to run, but we're worried that people will say they waste less than they actually do, so the results may be biased."),
    S('Tom', 'en-US', 'm', "Right. People want to look good. Then there are interviews with kitchen staff. They'd know a lot, but the catering manager told us we'd need to get permission first from the university's ethics committee."),
    S('Dr Hayes (tutor)', 'en-GB', 'f', "That's normal for interviews. What about measuring the waste directly?"),
    S('Tom', 'en-US', 'm', "Weighing the food waste each day is what we're most excited about. If we weigh what's left in the bins after every meal, it will produce the most accurate data."),
    S('Priya', 'en-GB', 'f', "We also thought about photographing students' plates before they're cleared. But honestly, with three cafeterias, that would take too long for just the two of us."),
    S('Tom', 'en-US', 'm', "And the last idea was analysing sales records. That's simple numbers, so it will be easy to analyse."),
    S('Dr Hayes (tutor)', 'en-GB', 'f', 'Good. Have you thought about which cafeteria to start with?'),
    S('Priya', 'en-GB', 'f', 'The one in the Engineering building. It serves the most meals, about two thousand a day.'),
    S('Dr Hayes (tutor)', 'en-GB', 'f', "And what's your main research question?"),
    S('Tom', 'en-US', 'm', "Originally we wanted to compare vegetarian and meat dishes, but we've decided to focus on portion sizes instead, because the kitchen changed its portions last term."),
    S('Dr Hayes (tutor)', 'en-GB', 'f', 'That gives you a natural comparison. What will you do with the results?'),
    S('Priya', 'en-GB', 'f', "We'd like to present them to the catering department, and maybe suggest smaller plates. A study in Denmark found that smaller plates reduced waste by around a fifth."),
    S('Dr Hayes (tutor)', 'en-GB', 'f', 'Now, the procedure. Talk me through it.'),
    S('Tom', 'en-US', 'm', "First, we'll get approval from the ethics committee. Then we'll run a pilot week to test our scales. After that, we'll collect data for four weeks, and finally we'll enter everything into a spreadsheet and compare it with last year's figures."),
  ],
  groups: [
    g('l3g1', 'matching', 'Questions 21–25. What do the students say about each data collection method? Choose FIVE answers from the list, A–F.', [
      q(21, 'matching', 'a survey of students', 'B', 'so the results may be biased', 'People may under-report their waste → biased.', 'قد يقلّل الناس من تقدير ما يهدرونه، لذا قد تكون النتائج متحيزة (B).', {}),
      q(22, 'matching', 'interviews with kitchen staff', 'C', "we'd need to get permission first", 'Permission from the ethics committee is required first.', 'يجب الحصول على إذن من لجنة الأخلاقيات أولاً (C).', {}),
      q(23, 'matching', 'weighing food waste', 'A', 'it will produce the most accurate data', 'Weighing gives the most accurate data.', 'وزن الطعام المهدَر يعطي أدق البيانات (A).', {}),
      q(24, 'matching', 'photographing plates', 'D', 'that would take too long for just the two of us', 'Three cafeterias, two people → too long.', 'ثلاث كافتيريات وشخصان فقط، لذا سيستغرق ذلك وقتاً طويلاً (D).', {}),
      q(25, 'matching', 'analysing sales records', 'F', 'it will be easy to analyse', 'Simple numbers → easy to analyse.', 'أرقام بسيطة، لذا سيكون تحليلها سهلاً (F).', { distractor: 'E is never said about any method.' }),
    ], {
      options: [
        { key: 'A', text: 'It will produce the most accurate data.' },
        { key: 'B', text: 'It may give biased results.' },
        { key: 'C', text: 'It requires permission first.' },
        { key: 'D', text: 'It would take too long.' },
        { key: 'E', text: 'It has already been done by another group.' },
        { key: 'F', text: 'It will be easy to analyse.' },
      ],
    }),
    g('l3g2', 'mcq', 'Questions 26–28. Choose the correct letter, A, B or C.', [
      q(26, 'mcq', 'Why have the students chosen the Engineering cafeteria?', 'B', 'It serves the most meals', 'It serves the most meals (about 2,000 a day).', 'لأنها تقدّم أكبر عدد من الوجبات (حوالي 2000 يومياً).', { options: ['It is the newest.', 'It serves the most meals.', 'It produces the most waste.'] }),
      q(27, 'mcq', 'What will the project focus on?', 'B', "we've decided to focus on portion sizes instead", '"Originally … but … instead" signals a change: portion sizes.', '«في البداية … لكن … بدلاً من ذلك» تشير إلى تغيير: حجم الحصص.', { options: ['vegetarian and meat dishes', 'portion sizes', 'food prices'], distractor: 'A – their original idea.' }),
      q(28, 'mcq', 'According to the study in Denmark, smaller plates reduced waste by about', 'B', 'reduced waste by around a fifth', 'A fifth = 20%. Listen for fractions paraphrased as percentages.', 'الخُمس يساوي 20%. انتبه إلى تحويل الكسور إلى نسب مئوية.', { options: ['5%', '20%', '50%'], paraphrase: 'a fifth → 20%' }),
    ]),
    g('l3g3', 'flowchart', 'Questions 29–30. Complete the flowchart below. Write ONE WORD ONLY for each answer.', [
      q(29, 'flowchart', 'Run a pilot week to test their ______', 'scales', 'run a pilot week to test our scales', 'They test their scales.', 'سيختبرون الموازين (scales).', {}),
      q(30, 'flowchart', 'Enter data into a ______', 'spreadsheet', 'enter everything into a spreadsheet', 'Data goes into a spreadsheet.', 'تُدخل البيانات في جدول بيانات (spreadsheet).', {}),
    ], { wordLimit: 1, layout: { kind: 'flow', title: 'Project procedure', rows: [['Get approval from the ethics committee'], ['Run a pilot week to test their {{29}}'], ['Collect data for four weeks'], ['Enter data into a {{30}}'], ["Compare with last year's figures"]] } }),
  ],
}

export const L4: ListeningPart = {
  id: 'l-heat',
  part: 4,
  title: 'Urban heat islands',
  context: 'A lecture on why cities are warmer than the countryside.',
  scenario: 'Academic lecture · monologue',
  segments: [
    S('Lecturer', 'en-US', 'f', 'Today I want to talk about a phenomenon known as the urban heat island. This term describes the way cities are often significantly warmer than the rural areas around them. On a summer evening, the difference can be as much as seven degrees Celsius.'),
    S('Lecturer', 'en-US', 'f', 'There are several causes. The first is the materials we build with. Asphalt and concrete absorb heat during the day and release it slowly at night, which is why the effect is strongest after sunset rather than at midday.'),
    S('Lecturer', 'en-US', 'f', 'Second, cities have far less vegetation. Plants cool the air through a process called evapotranspiration, in which water evaporates from leaves.'),
    S('Lecturer', 'en-US', 'f', 'Third, tall buildings trap heat and reduce wind speed, creating what are called urban canyons. And finally, waste heat from cars, factories and air conditioning units adds to the problem.'),
    S('Lecturer', 'en-US', 'f', 'Why does this matter? The most serious consequence is for health. During heatwaves, death rates rise sharply in cities, and elderly people are particularly at risk. Higher temperatures also increase demand for electricity, because more people use air conditioning, which in turn produces more waste heat. It is a vicious circle.'),
    S('Lecturer', 'en-US', 'f', 'So what can be done? One of the simplest solutions is to use reflective materials. Painting roofs white, for instance, can lower the roof surface temperature by up to thirty degrees.'),
    S('Lecturer', 'en-US', 'f', 'Another approach is to plant more trees. In the city of Medellín in Colombia, a network of green corridors along roads and waterways helped reduce local temperatures by around two degrees. Green roofs, which are covered with plants, also provide insulation for the building below.'),
    S('Lecturer', 'en-US', 'f', 'Researchers are now using satellite images to identify the hottest neighbourhoods, which are often the poorest, so that cities can target their efforts where they are needed most.'),
  ],
  groups: [
    g('l4g1', 'note', 'Questions 31–36. Complete the notes below. Write ONE WORD ONLY for each answer.', [
      q(31, 'note', 'Cities can be up to 7°C warmer on a summer ______', ['evening', 'evenings'], 'On a summer evening, the difference can be as much as seven degrees Celsius', '"As much as seven degrees" = up to 7°C, on a summer evening.', '«قد يصل الفرق إلى سبع درجات» في مساء صيفي (evening).', {}),
      q(32, 'note', 'Asphalt and concrete release heat slowly at ______', 'night', 'release it slowly at night', 'Heat is released at night, so the effect is strongest after sunset. "Midday" is a distractor.', 'تُطلق الحرارة ليلاً (night)، لذلك يكون التأثير أقوى بعد الغروب. كلمة midday فخ.', { distractor: 'midday' }),
      q(33, 'note', 'Evapotranspiration: water evaporates from ______', 'leaves', 'water evaporates from leaves', 'Water evaporates from leaves.', 'يتبخر الماء من الأوراق (leaves).', {}),
      q(34, 'note', 'Tall buildings trap heat and reduce ______ speed', 'wind', 'reduce wind speed', 'They reduce wind speed.', 'المباني العالية تقلّل سرعة الرياح (wind).', {}),
      q(35, 'note', 'Most serious consequence: risks to ______', 'health', 'The most serious consequence is for health', 'Health is the most serious consequence.', 'أخطر نتيجة تتعلق بالصحة (health).', {}),
      q(36, 'note', 'Higher temperatures increase demand for ______', 'electricity', 'increase demand for electricity', 'More air conditioning → more electricity.', 'زيادة استخدام المكيفات تعني طلباً أكبر على الكهرباء (electricity).', {}),
    ], { wordLimit: 1, layout: { kind: 'lines', title: 'Urban heat islands', rows: [['Cities can be up to 7°C warmer on a summer {{31}}'], ['Causes: asphalt and concrete release heat slowly at {{32}}'], ['Less vegetation: water evaporates from {{33}}'], ['Tall buildings reduce {{34}} speed'], ['Effects: most serious risks to {{35}}'], ['More demand for {{36}}']] } }),
    g('l4g2', 'sentence', 'Questions 37–38. Complete the sentences below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.', [
      q(37, 'sentence', 'Painting roofs white can lower the surface temperature by up to ______ degrees.', ['thirty', '30'], 'by up to thirty degrees', 'Up to thirty degrees. Do not confuse with 7 (city difference) or 2 (Medellín).', 'حتى ثلاثين درجة (30). لا تخلط مع 7 (فرق المدينة) أو 2 (ميديلين).', {}),
      q(38, 'sentence', 'Medellín created green ______ along roads and waterways.', 'corridors', 'a network of green corridors along roads and waterways', 'Green corridors.', 'ممرات خضراء (corridors).', {}),
    ], { wordLimit: 2 }),
    g('l4g3', 'short', 'Questions 39–40. Answer the questions below. Write NO MORE THAN TWO WORDS for each answer.', [
      q(39, 'short', 'What do researchers use to identify the hottest neighbourhoods?', ['satellite images', 'satellite imagery'], 'Researchers are now using satellite images', 'Satellite images.', 'صور الأقمار الصناعية (satellite images).', {}),
      q(40, 'short', 'What do green roofs provide for the building below?', 'insulation', 'also provide insulation for the building below', 'Insulation.', 'العزل الحراري (insulation).', {}),
    ], { wordLimit: 2 }),
  ],
}

export const LISTENING: ListeningPart[] = [L1, L2, L3, L4]

export function transcriptText(p: ListeningPart) {
  return p.segments.map((s) => s.text).join(' ')
}
