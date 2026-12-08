import type { Bi } from './types'
import { toHalf } from './scoring'
import { wordCount } from './answer'
import { VOCAB } from '../data/vocab'

export type IssueKind = 'grammar' | 'vocabulary' | 'cohesion' | 'punctuation' | 'spelling' | 'style'
export type Issue = {
  start: number
  end: number
  text: string
  kind: IssueKind
  rule: string
  suggestion?: string
  explain: Bi
  lesson?: string
  minimal: boolean // applied in the minimally improved version
}

type Rule = {
  id: string
  kind: IssueKind
  re: RegExp
  fix?: (m: RegExpExecArray) => string
  explain: Bi
  lesson?: string
  minimal?: boolean
}

const cap = (s: string, like: string) => (like[0] === like[0].toUpperCase() ? s[0].toUpperCase() + s.slice(1) : s)

const IRREG: Record<string, string> = { rised: 'rose', growed: 'grew', falled: 'fell', costed: 'cost', teached: 'taught', buyed: 'bought', thinked: 'thought', spended: 'spent', leaded: 'led', choosed: 'chose' }
const SPELL: Record<string, string> = {
  goverment: 'government', enviroment: 'environment', beleive: 'believe', recieve: 'receive', wich: 'which', becouse: 'because', alot: 'a lot', untill: 'until', sucess: 'success', accomodation: 'accommodation', developement: 'development', advertisment: 'advertisement', tecnology: 'technology', studing: 'studying', comming: 'coming', payed: 'paid', definately: 'definitely', seperate: 'separate', occured: 'occurred', begining: 'beginning', ecomony: 'economy', posible: 'possible', responsability: 'responsibility', knowlege: 'knowledge', opportunaty: 'opportunity', adress: 'address', foriegn: 'foreign', wether: 'whether', truely: 'truly', publically: 'publicly',
}
const UNCOUNT = ['informations', 'researches', 'advices', 'furnitures', 'equipments', 'knowledges', 'evidences', 'homeworks', 'traffics', 'pollutions']
const VERBS3 = ['go', 'have', 'do', 'make', 'work', 'live', 'want', 'need', 'say', 'take', 'use', 'play', 'think', 'like', 'help', 'cause', 'lead', 'give', 'show', 'seem', 'become', 'provide', 'affect', 'mean']
const MODAL_S = ['has', 'causes', 'makes', 'helps', 'leads', 'reduces', 'increases', 'gets', 'provides', 'creates', 'allows', 'gives', 'improves', 'affects', 'becomes', 'goes', 'does']

export const RULES: Rule[] = [
  { id: 'sva-3rd', kind: 'grammar', lesson: 'g-present-tenses', minimal: true, re: new RegExp(`\\b(he|she|it|everyone|everybody|nobody|technology|the government|society)\\s+(${VERBS3.join('|')})\\b`, 'gi'), fix: (m) => m[1] + ' ' + (m[2].toLowerCase() === 'have' ? 'has' : m[2].toLowerCase() === 'do' ? 'does' : m[2].toLowerCase() === 'go' ? 'goes' : m[2] + 's'), explain: { en: 'A singular third-person subject needs a verb ending in -s in the present simple.', ar: 'الفاعل المفرد الغائب (he/she/it) يحتاج فعلاً مضافاً إليه s في المضارع البسيط.' } },
  { id: 'number-of', kind: 'grammar', lesson: 'g-sva', minimal: true, re: /\b(the (?:number|percentage|proportion|amount|quality|price) of [a-z ]{1,30}?)\s+(are|were|have)\b/gi, fix: (m) => m[1] + ' ' + ({ are: 'is', were: 'was', have: 'has' } as Record<string, string>)[m[2].toLowerCase()], explain: { en: 'The head noun ("number", "percentage"…) is singular, so the verb must be singular.', ar: 'الاسم الرئيسي (number أو percentage…) مفرد، لذا يجب أن يكون الفعل مفرداً.' } },
  { id: 'people-is', kind: 'grammar', lesson: 'g-sva', minimal: true, re: /\b(people|children|police)\s+(is|was|has)\b/gi, fix: (m) => m[1] + ' ' + ({ is: 'are', was: 'were', has: 'have' } as Record<string, string>)[m[2].toLowerCase()], explain: { en: '"People" and "children" are plural nouns.', ar: 'كلمتا people وchildren جمع، لذا نستخدم فعل الجمع.' } },
  { id: 'uncountable', kind: 'grammar', lesson: 'g-countable', minimal: true, re: new RegExp(`\\b(${UNCOUNT.join('|')})\\b`, 'gi'), fix: (m) => m[1].replace(/es$|s$/i, '').replace(/researche$/i, 'research'), explain: { en: 'This noun is uncountable in English and has no plural form.', ar: 'هذا الاسم غير معدود في الإنجليزية ولا يُجمع.' } },
  { id: 'double-comp', kind: 'grammar', lesson: 'g-comparatives', minimal: true, re: /\bmore\s+(bigger|higher|lower|better|worse|larger|smaller|cheaper|faster|easier|harder|older|younger|greater)\b/gi, fix: (m) => m[1], explain: { en: 'Do not combine "more" with an -er comparative.', ar: 'لا تجمع بين more والصيغة المنتهية بـ er.' } },
  { id: 'modal-to', kind: 'grammar', lesson: 'g-modals', minimal: true, re: /\b(should|must|can|could|will|would|might|may)\s+to\s+(\w+)/gi, fix: (m) => m[1] + ' ' + m[2], explain: { en: 'Modal verbs are followed by the base verb without "to".', ar: 'الأفعال الناقصة يتبعها الفعل الأساسي دون to.' } },
  { id: 'modal-s', kind: 'grammar', lesson: 'g-modals', minimal: true, re: new RegExp(`\\b(can|could|should|will|would|may|might|must)\\s+(${MODAL_S.join('|')})\\b`, 'gi'), fix: (m) => m[1] + ' ' + (m[2].toLowerCase() === 'has' ? 'have' : m[2].toLowerCase() === 'goes' ? 'go' : m[2].toLowerCase() === 'does' ? 'do' : m[2].replace(/ies$/, 'y').replace(/s$/, '')), explain: { en: 'After a modal verb, use the base form (no -s).', ar: 'بعد الفعل الناقص نستخدم الفعل في صيغته الأساسية دون s.' } },
  { id: 'although-but', kind: 'cohesion', lesson: 'g-linking', minimal: true, re: /\b(although|though|even though)\b([^.!?]{3,120}?),\s*but\b/gi, fix: (m) => m[1] + m[2] + ',', explain: { en: 'Use either "although" or "but", not both in one sentence.', ar: 'استخدم although أو but وليس كليهما في جملة واحدة (على عكس «رغم أن… إلا أن» في العربية).' } },
  { id: 'despite-of', kind: 'grammar', lesson: 'g-linking', minimal: true, re: /\bdespite of\b/gi, fix: () => 'despite', explain: { en: 'Say "despite" or "in spite of", never "despite of".', ar: 'نقول despite أو in spite of، ولا نقول despite of.' } },
  { id: 'despite-clause', kind: 'grammar', lesson: 'g-linking', re: /\bdespite\s+(it|they|he|she|we|people|there)\s+(is|are|was|were|has|have)\b/gi, fix: (m) => 'although ' + m[1] + ' ' + m[2], explain: { en: '"Despite" is followed by a noun or -ing form, not a full clause. Use "although" before a clause.', ar: 'despite يتبعها اسم أو فعل مع ing وليس جملة كاملة؛ استخدم although قبل الجملة.' } },
  { id: 'prep-depend', kind: 'grammar', lesson: 'g-prepositions', minimal: true, re: /\b(depend|depends|depended|depending)\s+of\b/gi, fix: (m) => m[1] + ' on', explain: { en: 'The correct preposition is "depend on".', ar: 'حرف الجر الصحيح هو depend on.' } },
  { id: 'prep-interested', kind: 'grammar', lesson: 'g-prepositions', minimal: true, re: /\binterested\s+(about|on|for)\b/gi, fix: () => 'interested in', explain: { en: 'The correct preposition is "interested in".', ar: 'حرف الجر الصحيح interested in.' } },
  { id: 'prep-discuss', kind: 'grammar', lesson: 'g-prepositions', minimal: true, re: /\b(discuss|discussed|discusses|emphasise|emphasize|emphasised|emphasized)\s+(about|on)\b/gi, fix: (m) => m[1], explain: { en: '"Discuss" and "emphasise" take a direct object, with no preposition.', ar: 'الفعلان discuss وemphasise يأخذان مفعولاً مباشراً دون حرف جر.' } },
  { id: 'prep-by', kind: 'grammar', lesson: 'g-prepositions', minimal: true, re: /\b(increased|decreased|rose|fell|grew|dropped|declined)\s+with\s+(\d)/gi, fix: (m) => m[1] + ' by ' + m[2], explain: { en: 'Use "by" for the amount of change (rose by 5%).', ar: 'استخدم by لمقدار التغيير (rose by 5%).' } },
  { id: 'if-will', kind: 'grammar', lesson: 'g-conditionals', re: /\bif\s+[a-z ]{1,40}?\bwill\b/gi, explain: { en: 'Do not use "will" in the if-clause of a conditional; use the present simple (first conditional) or past simple (second).', ar: 'لا تستخدم will في جملة if؛ استخدم المضارع البسيط (الشرطية الأولى) أو الماضي البسيط (الثانية).' } },
  { id: 'intransitive-passive', kind: 'grammar', lesson: 'g-passive', minimal: true, re: /\b(is|was|were|are|been)\s+(happened|occurred|existed|appeared|arrived|died)\b/gi, fix: (m) => m[2], explain: { en: 'Verbs like "happen" and "occur" cannot be passive.', ar: 'الأفعال اللازمة مثل happen وoccur لا تُبنى للمجهول.' } },
  { id: 'make-do', kind: 'vocabulary', lesson: 'g-common-errors', minimal: true, re: /\b(make|makes|made|making)\s+((?:my|your|his|her|their|our|some|more|the)\s+)?(homework|research|exercise|business)\b/gi, fix: (m) => ({ make: 'do', makes: 'does', made: 'did', making: 'doing' } as Record<string, string>)[m[1].toLowerCase()] + ' ' + (m[2] || '') + m[3], explain: { en: 'Collocation: do homework / do research / do exercise / do business.', ar: 'المتلازمات الصحيحة: do homework وdo research وdo exercise وdo business.' } },
  { id: 'irregular', kind: 'grammar', lesson: 'g-past-tenses', minimal: true, re: new RegExp(`\\b(${Object.keys(IRREG).join('|')})\\b`, 'gi'), fix: (m) => cap(IRREG[m[1].toLowerCase()], m[1]), explain: { en: 'This verb is irregular in the past tense.', ar: 'هذا الفعل شاذ في صيغة الماضي.' } },
  { id: 'spelling', kind: 'spelling', minimal: true, re: new RegExp(`\\b(${Object.keys(SPELL).join('|')})\\b`, 'gi'), fix: (m) => cap(SPELL[m[1].toLowerCase()], m[1]), explain: { en: 'Spelling error. Spelling affects Lexical Resource.', ar: 'خطأ إملائي، والإملاء يؤثر على درجة المفردات (Lexical Resource).' } },
  { id: 'lowercase-i', kind: 'punctuation', lesson: 'g-punctuation', minimal: true, re: /(^|[\s(])i(?=[\s',])/g, fix: (m) => m[1] + 'I', explain: { en: 'The pronoun "I" is always a capital letter.', ar: 'الضمير I يُكتب دائماً بحرف كبير.' } },
  { id: 'comma-splice', kind: 'punctuation', lesson: 'g-punctuation', re: /,\s+(it|they|this|he|she|we|there|these)\s+(is|are|was|were|has|have|can|will|also)\b/gi, explain: { en: 'Possible comma splice: two complete sentences joined only by a comma. Use a full stop, a semicolon or a conjunction (and, but, so, because).', ar: 'احتمال ربط جملتين كاملتين بفاصلة فقط. استخدم نقطة أو فاصلة منقوطة أو أداة ربط مثل and أو because.' } },
  { id: 'article-general', kind: 'grammar', lesson: 'g-articles', re: /(^|[.!?]\s+)(The)\s+(education|society|technology|pollution|health|money|unemployment|nature|crime|tourism|globalisation|globalization)\b(?!\s+(of|in|for|that|which|sector|system|industry))/g, fix: (m) => m[1] + m[3][0].toUpperCase() + m[3].slice(1), explain: { en: 'General uncountable nouns usually take no article ("Education is…", not "The education is…").', ar: 'الأسماء غير المعدودة بمعناها العام لا تأخذ the عادةً (Education is وليس The education is).' } },
  { id: 'very-very', kind: 'vocabulary', re: /\bvery\s+very\b/gi, fix: () => 'extremely', explain: { en: 'Avoid "very very"; use a precise adverb such as "extremely".', ar: 'تجنب تكرار very very واستخدم ظرفاً دقيقاً مثل extremely.' } },
  { id: 'very-big', kind: 'vocabulary', re: /\bvery\s+(big|bad|good|important)\b/gi, fix: (m) => ({ big: 'substantial', bad: 'serious', good: 'beneficial', important: 'crucial' } as Record<string, string>)[m[1].toLowerCase()], explain: { en: 'Replace "very + basic adjective" with one precise adjective to improve Lexical Resource.', ar: 'استبدل very + صفة بسيطة بصفة واحدة دقيقة لرفع درجة المفردات.' } },
  { id: 'informal', kind: 'style', re: /\b(kids|stuff|things like that|gonna|wanna|a lot of|lots of|nowadays,? (?:people|many))\b/gi, fix: (m) => ({ kids: 'children', stuff: 'items', 'a lot of': 'a large number of', 'lots of': 'many' } as Record<string, string>)[m[1].toLowerCase()] || m[1], explain: { en: 'Informal or over-used expression. Prefer a more academic alternative in IELTS Writing.', ar: 'تعبير غير رسمي أو مستهلك؛ استخدم بديلاً أكاديمياً في كتابة IELTS.' } },
  { id: 'contraction', kind: 'style', re: /\b(don't|doesn't|can't|won't|isn't|aren't|it's|didn't|wouldn't|shouldn't)\b/gi, fix: (m) => ({ "don't": 'do not', "doesn't": 'does not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not', "it's": 'it is', "didn't": 'did not', "wouldn't": 'would not', "shouldn't": 'should not' } as Record<string, string>)[m[1].toLowerCase()], explain: { en: 'Contractions are informal; write the full form in academic writing.', ar: 'الاختصارات غير رسمية؛ اكتب الصيغة الكاملة في الكتابة الأكاديمية.' } },
  { id: 'opinion-t1', kind: 'style', re: /\b(I think|in my opinion|I believe|I feel)\b/gi, explain: { en: 'Task 1 is an objective report: do not give personal opinions.', ar: 'المهمة الأولى تقرير موضوعي؛ لا تذكر آراء شخصية.' } },
]

const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'consequently', 'as a result', 'on the other hand', 'in contrast', 'by contrast', 'whereas', 'while', 'although', 'firstly', 'secondly', 'finally', 'in conclusion', 'overall', 'for example', 'for instance', 'such as', 'similarly', 'nevertheless', 'thus', 'because', 'since', 'meanwhile', 'in comparison', 'to sum up', 'in short', 'admittedly']
const STOP = new Set('the a an and or but of to in on at for with by from as is are was were be been being this that these those it its their there they them he she we you i his her our your which who whom what when where why how than then so such not no can could would should will may might must do does did have has had also more most very many much some any all each other into over under about between during after before because while if'.split(' '))
const ACADEMIC = new Set(['significant', 'significantly', 'considerable', 'substantial', 'consequently', 'furthermore', 'moreover', 'nevertheless', 'approximately', 'proportion', 'fluctuate', 'fluctuated', 'decline', 'declined', 'contribute', 'implement', 'policy', 'impact', 'crucial', 'essential', 'factor', 'factors', 'perspective', 'evidence', 'analysis', 'individual', 'individuals', 'economic', 'sustainable', 'beneficial', 'detrimental', 'whereas', 'subsequently', 'overall', 'trend', 'marked', 'steadily', 'sharply', 'gradually', 'respectively', 'compared', 'comparison', 'alleviate', 'mitigate', 'enhance', 'foster', 'prioritise', 'prioritize', 'allocate', 'regulation', 'legislation', ...VOCAB.map((v) => v.word.toLowerCase())])
const SYN: Record<string, string[]> = Object.fromEntries(VOCAB.filter((v) => v.syn.length).map((v) => [v.word.toLowerCase(), v.syn]))
Object.assign(SYN, { important: ['crucial', 'essential', 'vital'], people: ['individuals', 'citizens', 'the public'], problem: ['issue', 'challenge'], increase: ['rise', 'growth'], increased: ['rose', 'grew', 'climbed'], good: ['beneficial', 'positive'], bad: ['harmful', 'detrimental'], big: ['large', 'substantial'], think: ['believe', 'argue', 'maintain'], help: ['assist', 'support'], show: ['illustrate', 'indicate', 'demonstrate'], government: ['the state', 'authorities'], students: ['learners', 'undergraduates'], money: ['funds', 'finance'], countries: ['nations', 'states'], percentage: ['proportion', 'share'], number: ['figure', 'total'] })

export type TaskSpec = { kind: 1 | 2; keywords: string[]; parts?: string[]; type?: string; keyFeatures?: string[]; minWords?: number }

export type Evaluation = {
  words: number
  paragraphs: number
  sentences: number
  issues: Issue[]
  criteria: { key: string; label: string; band: number; reasons: Bi[] }[]
  band: number
  repetition: { word: string; count: number; alternatives: string[] }[]
  linkers: { word: string; count: number }[]
  ttr: number
  academicHits: string[]
  complexRatio: number
  coverage: { found: string[]; missing: string[] }
  structure: { overview?: boolean; position?: boolean; conclusion?: boolean; examples?: boolean }
  minimalText: string
  correctedText: string
  recommendations: Bi[]
  lessons: string[]
}

export function findIssues(text: string, kind: 1 | 2 | 'speech'): Issue[] {
  const issues: Issue[] = []
  for (const r of RULES) {
    if (r.id === 'opinion-t1' && kind !== 1) continue
    if (kind === 'speech' && ['contraction', 'lowercase-i', 'comma-splice', 'spelling', 'article-general', 'informal'].includes(r.id)) continue
    r.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = r.re.exec(text))) {
      if (m[0].length === 0) {
        r.re.lastIndex++
        continue
      }
      const start = m.index
      const end = m.index + m[0].length
      if (issues.some((i) => start < i.end && end > i.start)) continue
      if (r.id === 'comma-splice') {
        // A comma after an introductory subordinate clause ("If X, they will…") is correct.
        const sentStart = Math.max(text.lastIndexOf('.', start), text.lastIndexOf('!', start), text.lastIndexOf('?', start), text.lastIndexOf('\n', start)) + 1
        if (/^\s*(if|when|whenever|although|though|because|while|since|unless|after|before|as|once|even if|even though|whereas)\b/i.test(text.slice(sentStart, start))) continue
      }
      issues.push({ start, end, text: m[0], kind: r.kind, rule: r.id, suggestion: r.fix ? r.fix(m) : undefined, explain: r.explain, lesson: r.lesson, minimal: !!r.minimal })
    }
  }
  return issues.sort((a, b) => a.start - b.start)
}

export function applyFixes(text: string, issues: Issue[], onlyMinimal: boolean): string {
  let out = ''
  let pos = 0
  for (const i of issues) {
    if (!i.suggestion || (onlyMinimal && !i.minimal)) continue
    out += text.slice(pos, i.start) + i.suggestion
    pos = i.end
  }
  return out + text.slice(pos)
}

function sentencesOf(text: string) {
  return text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => wordCount(s) > 0)
}

const clamp = (x: number, lo = 3, hi = 8) => Math.max(lo, Math.min(hi, x))

export function evaluateWriting(text: string, task: TaskSpec): Evaluation {
  const words = wordCount(text)
  const paras = text.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean)
  const sents = sentencesOf(text)
  const lower = text.toLowerCase()
  const tokens = lower.match(/[a-z][a-z'-]*/g) || []
  const content = tokens.filter((t) => !STOP.has(t) && t.length > 2)
  const issues = findIssues(text, task.kind)
  const grammarErr = issues.filter((i) => i.kind === 'grammar' || i.kind === 'punctuation' || i.kind === 'cohesion').length
  const spellErr = issues.filter((i) => i.kind === 'spelling').length
  const styleErr = issues.filter((i) => i.kind === 'style' || i.kind === 'vocabulary').length
  const per100 = (n: number) => (n / Math.max(words, 1)) * 100

  // lexical measures
  const uniq = new Set(content)
  const ttr = content.length ? uniq.size / content.length : 0
  const freq: Record<string, number> = {}
  content.forEach((t) => (freq[t] = (freq[t] || 0) + 1))
  const promptWords = new Set(task.keywords.flatMap((k) => k.toLowerCase().split(' ')))
  const repetition = Object.entries(freq)
    .filter(([w, c]) => c >= Math.max(4, Math.round(words / 60)) && w.length > 3 && !promptWords.has(w) && !/^\d/.test(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count, alternatives: SYN[word] || [] }))
  const academicHits = Array.from(new Set(tokens.filter((t) => ACADEMIC.has(t))))

  // cohesion
  const linkerCounts = LINKERS.map((l) => ({ word: l, count: (lower.match(new RegExp(`\\b${l}\\b`, 'g')) || []).length })).filter((l) => l.count > 0)
  const linkerVariety = linkerCounts.length
  const overused = linkerCounts.filter((l) => l.count >= 3 && !['because', 'while', 'such as'].includes(l.word))
  const reference = (lower.match(/\b(this|these|such|which|those|its|their)\b/g) || []).length
  const complex = sents.filter((s) => /\b(because|although|though|while|whereas|which|who|whose|if|unless|when|since|so that|despite|in order to|having|that)\b/i.test(s)).length
  const complexRatio = sents.length ? complex / sents.length : 0

  // task fulfilment
  const found = task.keywords.filter((k) => lower.includes(k.toLowerCase()))
  const missing = task.keywords.filter((k) => !lower.includes(k.toLowerCase()))
  const coverage = task.keywords.length ? found.length / task.keywords.length : 1
  const structure: Evaluation['structure'] = {}
  const reasons = { ta: [] as Bi[], cc: [] as Bi[], lr: [] as Bi[], gra: [] as Bi[] }
  let ta = 5
  const minWords = task.minWords ?? (task.kind === 1 ? 150 : 250)

  if (task.kind === 1) {
    structure.overview = /\b(overall|in general|it is clear that|generally speaking|the most striking|in broad terms|it is evident)\b/i.test(text)
    const numbers = (text.match(/\d+(\.\d+)?\s?(%|per ?cent|million|billion|\$)?/g) || []).length
    const comparisons = (lower.match(/\b(higher|lower|more|less|larger|smaller|whereas|while|compared|than|twice|half|by contrast|in contrast|similarly|the same)\b/g) || []).length
    if (structure.overview) { ta += 1.5; reasons.ta.push({ en: 'An overview of the main trends is present.', ar: 'توجد نظرة عامة على الاتجاهات الرئيسية.' }) }
    else reasons.ta.push({ en: 'No clear overview found (start a sentence with "Overall,"). Without an overview, Task Achievement is limited.', ar: 'لم نجد نظرة عامة واضحة (ابدأ جملة بـ Overall). غيابها يحدّ من درجة إنجاز المهمة.' })
    if (numbers >= 4) { ta += 0.5; reasons.ta.push({ en: `Data is supported with figures (${numbers} numbers cited).`, ar: `البيانات مدعومة بالأرقام (${numbers} رقماً).` }) }
    else reasons.ta.push({ en: 'Too few figures: support key features with data.', ar: 'الأرقام قليلة: ادعم السمات الرئيسية بالبيانات.' })
    if (comparisons >= 4) { ta += 0.5; reasons.ta.push({ en: 'Comparisons are made between categories.', ar: 'توجد مقارنات بين الفئات.' }) }
    else reasons.ta.push({ en: 'Make more comparisons (higher than, whereas, twice as…).', ar: 'أضف مقارنات أكثر (higher than وwhereas وtwice as).' })
    if (/\b(I think|in my opinion|I believe)\b/i.test(text)) { ta -= 0.5; reasons.ta.push({ en: 'Personal opinion is not appropriate in Task 1.', ar: 'الرأي الشخصي غير مناسب في المهمة الأولى.' }) }
    if (!structure.overview) ta = Math.min(ta, 5)
  } else {
    structure.position = /\b(I (strongly |partly |largely |completely |firmly )?(agree|disagree|believe|would argue|am convinced|think)|in my (view|opinion)|from my perspective|personally)\b/i.test(text)
    structure.conclusion = /\b(in conclusion|to conclude|to sum up|overall|in summary|in short)\b/i.test(paras[paras.length - 1] || '')
    structure.examples = /\b(for example|for instance|such as|a case in point|to illustrate)\b/i.test(text)
    const needsPosition = ['opinion', 'discussion', 'advantages', 'twopart'].includes(task.type || '')
    if (structure.position) { ta += 1; reasons.ta.push({ en: 'Your position is clearly stated.', ar: 'موقفك مذكور بوضوح.' }) }
    else if (needsPosition) reasons.ta.push({ en: 'No clear position found. This question asks for your view.', ar: 'لم نجد موقفاً واضحاً، والسؤال يطلب رأيك.' })
    else ta += 0.5
    if (structure.examples) { ta += 0.5; reasons.ta.push({ en: 'Ideas are supported with examples.', ar: 'الأفكار مدعومة بأمثلة.' }) }
    else reasons.ta.push({ en: 'Add specific examples to develop your ideas.', ar: 'أضف أمثلة محددة لتطوير أفكارك.' })
    const body = paras.slice(1, -1)
    const avgBody = body.length ? body.reduce((a, p) => a + wordCount(p), 0) / body.length : 0
    if (body.length >= 2 && avgBody >= 60) { ta += 0.5; reasons.ta.push({ en: 'Body paragraphs are developed (average ' + Math.round(avgBody) + ' words).', ar: 'فقرات العرض مطوّرة (بمتوسط ' + Math.round(avgBody) + ' كلمة).' }) }
    else reasons.ta.push({ en: 'Body paragraphs need more development: explain, then give an example.', ar: 'فقرات العرض تحتاج تطويراً: اشرح ثم أعطِ مثالاً.' })
    if (structure.conclusion) ta += 0.25
    else reasons.ta.push({ en: 'Add a short conclusion that restates your position.', ar: 'أضف خاتمة قصيرة تعيد موقفك.' })
  }
  if (coverage >= 0.6) { ta += 0.5 } else reasons.ta.push({ en: 'The response may not address the topic fully. Missing key terms: ' + missing.slice(0, 4).join(', ') + '.', ar: 'قد لا تغطي الإجابة الموضوع كاملاً. كلمات أساسية غائبة: ' + missing.slice(0, 4).join('، ') + '.' })
  if (words < minWords) {
    const pen = words < minWords * 0.8 ? 1.5 : 0.5
    ta -= pen
    reasons.ta.push({ en: `Under the minimum length (${words}/${minWords} words). Short responses lose marks in Task ${task.kind === 1 ? 'Achievement' : 'Response'}.`, ar: `أقل من الحد الأدنى (${words}/${minWords} كلمة)، والإجابات القصيرة تخسر درجات.` })
  }

  // Coherence & cohesion
  let cc = 5
  const wantParas = task.kind === 1 ? 3 : 4
  if (paras.length >= wantParas) { cc += 1; reasons.cc.push({ en: `Clear paragraphing (${paras.length} paragraphs).`, ar: `تقسيم واضح للفقرات (${paras.length} فقرات).` }) }
  else reasons.cc.push({ en: `Use at least ${wantParas} paragraphs, separated by blank lines.`, ar: `استخدم ${wantParas} فقرات على الأقل مفصولة بسطر فارغ.` })
  if (linkerVariety >= 8) { cc += 1 } else if (linkerVariety >= 5) { cc += 0.5 }
  reasons.cc.push({ en: `${linkerVariety} different linking expressions used.`, ar: `استُخدمت ${linkerVariety} أدوات ربط مختلفة.` })
  if (overused.length) { cc -= 0.5; reasons.cc.push({ en: 'Mechanical overuse of: ' + overused.map((o) => `"${o.word}" ×${o.count}`).join(', ') + '. Vary or use reference words instead.', ar: 'إفراط آلي في: ' + overused.map((o) => `${o.word} ×${o.count}`).join('، ') + '. نوّع أو استخدم كلمات الإحالة.' }) }
  if (reference >= 4) { cc += 0.5; reasons.cc.push({ en: 'Good use of referencing (this, these, which).', ar: 'استخدام جيد للإحالة (this وthese وwhich).' }) }
  const splices = issues.filter((i) => i.rule === 'comma-splice').length
  if (splices >= 2) { cc -= 0.5; reasons.cc.push({ en: 'Several possible comma splices weaken sentence boundaries.', ar: 'عدة حالات محتملة لربط الجمل بالفواصل تُضعف حدود الجمل.' }) }
  if (paras.length <= 1) cc = Math.min(cc, 5)

  // Lexical resource
  let lr = ttr < 0.4 ? 5 : ttr < 0.5 ? 5.5 : ttr < 0.58 ? 6 : ttr < 0.66 ? 6.5 : 7
  reasons.lr.push({ en: `Lexical variety: ${Math.round(ttr * 100)}% of content words are different.`, ar: `تنوع المفردات: ${Math.round(ttr * 100)}% من الكلمات المضمونية مختلفة.` })
  if (academicHits.length >= 6) { lr += 1 } else if (academicHits.length >= 3) { lr += 0.5 }
  reasons.lr.push({ en: `${academicHits.length} academic/topic words: ${academicHits.slice(0, 8).join(', ') || '—'}.`, ar: `${academicHits.length} كلمة أكاديمية/موضوعية.` })
  if (per100(spellErr) > 1) { lr -= 0.5; reasons.lr.push({ en: `${spellErr} spelling error(s) detected.`, ar: `${spellErr} خطأ إملائي.` }) }
  if (repetition.length >= 2) { lr -= 0.5; reasons.lr.push({ en: 'Repetition of: ' + repetition.map((r) => r.word).join(', ') + '.', ar: 'تكرار للكلمات: ' + repetition.map((r) => r.word).join('، ') + '.' }) }
  if (styleErr >= 3) { lr -= 0.5; reasons.lr.push({ en: 'Several informal or imprecise expressions.', ar: 'عدة تعبيرات غير رسمية أو غير دقيقة.' }) }
  if (words < 60) lr = Math.min(lr, 5)

  // Grammar
  const e = per100(grammarErr)
  let gra = e >= 6 ? 4.5 : e >= 4 ? 5 : e >= 2.5 ? 5.5 : e >= 1.5 ? 6 : e >= 0.7 ? 6.5 : 7
  reasons.gra.push({ en: `${grammarErr} detected grammar/punctuation issue(s) (${e.toFixed(1)} per 100 words).`, ar: `${grammarErr} خطأ نحوي/ترقيم مكتشف (${e.toFixed(1)} لكل 100 كلمة).` })
  if (complexRatio >= 0.5 && e < 2.5) { gra += 0.5; reasons.gra.push({ en: `Good range: ${Math.round(complexRatio * 100)}% of sentences are complex.`, ar: `تنوع جيد: ${Math.round(complexRatio * 100)}% من الجمل معقدة.` }) }
  else if (complexRatio < 0.3) { gra -= 0.5; reasons.gra.push({ en: `Limited range: only ${Math.round(complexRatio * 100)}% complex sentences. Add subordinate clauses (although, which, if).`, ar: `تنوع محدود: ${Math.round(complexRatio * 100)}% فقط جمل معقدة. أضف جملاً تابعة (although وwhich وif).` }) }
  if (words < 60) gra = Math.min(gra, 5)

  const criteria = [
    { key: 'ta', label: task.kind === 1 ? 'Task Achievement' : 'Task Response', band: toHalf(clamp(ta)), reasons: reasons.ta },
    { key: 'cc', label: 'Coherence and Cohesion', band: toHalf(clamp(cc)), reasons: reasons.cc },
    { key: 'lr', label: 'Lexical Resource', band: toHalf(clamp(lr)), reasons: reasons.lr },
    { key: 'gra', label: 'Grammatical Range and Accuracy', band: toHalf(clamp(gra)), reasons: reasons.gra },
  ]
  const band = words < 20 ? 0 : toHalf(criteria.reduce((a, c) => a + c.band, 0) / 4)

  const lessons = Array.from(new Set(issues.map((i) => i.lesson).filter(Boolean) as string[]))
  const recommendations: Bi[] = []
  const weakest = criteria.slice().sort((a, b) => a.band - b.band)[0]
  recommendations.push({ en: `Your lowest criterion is ${weakest.label} (≈${weakest.band}). Focus on it first: ${weakest.reasons.find((r) => /no |add|use|too|limited|missing|under/i.test(r.en))?.en || 'review the feedback above.'}`, ar: `أضعف معيار لديك هو ${weakest.label} (≈${weakest.band}). ركّز عليه أولاً.` })
  if (lessons.length) recommendations.push({ en: 'Study the linked grammar lessons for the errors highlighted in your text.', ar: 'ادرس دروس القواعد المرتبطة بالأخطاء المظللة في نصك.' })
  if (repetition.length) recommendations.push({ en: `Replace repeated words: ${repetition.map((r) => r.word + (r.alternatives.length ? ' → ' + r.alternatives.slice(0, 2).join('/') : '')).join('; ')}.`, ar: 'استبدل الكلمات المكررة بمرادفات مناسبة كما هو مقترح.' })
  if (task.kind === 2 && !structure.examples) recommendations.push({ en: 'Use the PEEL pattern in each body paragraph: Point → Explain → Example → Link.', ar: 'استخدم نمط PEEL في كل فقرة: فكرة ← شرح ← مثال ← ربط.' })

  return {
    words, paragraphs: paras.length, sentences: sents.length, issues, criteria, band, repetition,
    linkers: linkerCounts, ttr, academicHits, complexRatio,
    coverage: { found, missing }, structure,
    minimalText: applyFixes(text, issues, true),
    correctedText: applyFixes(text, issues, false),
    recommendations, lessons,
  }
}

// ---------------- Speaking transcript analysis ----------------

const FILLERS = ['um', 'uh', 'er', 'erm', 'ah', 'hmm', 'like', 'you know', 'i mean', 'kind of', 'sort of', 'basically', 'actually']

export type SpeechEval = {
  words: number
  wpm: number | null
  fillers: { word: string; count: number }[]
  repeats: string[]
  shortAnswers: number
  incomplete: number
  issues: Issue[]
  ttr: number
  criteria: { key: string; label: string; band: number | null; reasons: Bi[] }[]
  band: number | null
  note: Bi
}

export function evaluateSpeech(turns: { part: number; a: string; seconds: number }[]): SpeechEval {
  const all = turns.map((t) => t.a).join(' ')
  const lower = all.toLowerCase()
  const words = wordCount(all)
  const secs = turns.reduce((a, t) => a + t.seconds, 0)
  const wpm = secs > 10 ? Math.round((words / secs) * 60) : null
  const fillers = FILLERS.map((f) => ({ word: f, count: (lower.match(new RegExp(`\\b${f}\\b`, 'g')) || []).length })).filter((f) => f.count > (f.word === 'like' || f.word === 'actually' ? 2 : 0))
  const fillerTotal = fillers.reduce((a, f) => a + f.count, 0)
  const repeats = Array.from(new Set((lower.match(/\b(\w+)\s+\1\b/g) || [])))
  const shortAnswers = turns.filter((t) => (t.part === 2 ? wordCount(t.a) < 120 : wordCount(t.a) < 15)).length
  const incomplete = turns.filter((t) => /\b(and|but|because|so|the|a)\s*$/i.test(t.a.trim())).length
  const issues = findIssues(all, 'speech')
  const tokens = (lower.match(/[a-z']+/g) || []).filter((t) => !STOP.has(t) && t.length > 2)
  const ttr = tokens.length ? new Set(tokens).size / tokens.length : 0
  const academic = Array.from(new Set(tokens.filter((t) => ACADEMIC.has(t))))
  const complex = (lower.match(/\b(because|although|which|who|if|when|while|whereas|so that|unless)\b/g) || []).length

  const fc: Bi[] = []
  let f = 6
  if (wpm !== null) {
    if (wpm < 80) { f -= 1; fc.push({ en: `Speech rate is slow (${wpm} words/min). Practise speaking in longer chunks.`, ar: `سرعة الكلام بطيئة (${wpm} كلمة/دقيقة). تدرّب على الكلام بمقاطع أطول.` }) }
    else if (wpm > 170) { fc.push({ en: `Very fast (${wpm} wpm); make sure ideas stay organised.`, ar: `سريع جداً (${wpm} كلمة/دقيقة)؛ تأكد من تنظيم الأفكار.` }) }
    else { f += 0.5; fc.push({ en: `Natural speech rate (${wpm} words/min).`, ar: `سرعة كلام طبيعية (${wpm} كلمة/دقيقة).` }) }
  }
  const fillerRate = (fillerTotal / Math.max(words, 1)) * 100
  if (fillerRate > 4) { f -= 1; fc.push({ en: `Frequent fillers (${fillerTotal}): ${fillers.map((x) => x.word).join(', ')}.`, ar: `كلمات حشو كثيرة (${fillerTotal}).` }) }
  else if (fillerRate > 2) { f -= 0.5; fc.push({ en: `Some fillers (${fillerTotal}).`, ar: `بعض كلمات الحشو (${fillerTotal}).` }) }
  if (repeats.length >= 2) { f -= 0.5; fc.push({ en: 'Repeated words suggest self-correction or hesitation: ' + repeats.slice(0, 4).join(', '), ar: 'تكرار الكلمات يدل على تردد أو تصحيح ذاتي.' }) }
  if (shortAnswers > turns.length / 3) { f -= 1; fc.push({ en: `${shortAnswers} answer(s) were too short. Extend with a reason and an example.`, ar: `${shortAnswers} إجابة قصيرة جداً. أضف سبباً ومثالاً.` }) }
  if (incomplete) { f -= 0.5; fc.push({ en: `${incomplete} answer(s) ended mid-sentence.`, ar: `${incomplete} إجابة انتهت في منتصف الجملة.` }) }
  if (complex >= turns.length) { f += 0.5; fc.push({ en: 'Good use of connectives to extend answers.', ar: 'استخدام جيد لأدوات الربط لتطوير الإجابات.' }) }

  const lrR: Bi[] = []
  let l = ttr < 0.45 ? 5 : ttr < 0.55 ? 5.5 : ttr < 0.62 ? 6 : 6.5
  if (academic.length >= 5) l += 1
  else if (academic.length >= 2) l += 0.5
  lrR.push({ en: `Variety ${Math.round(ttr * 100)}%; less common words: ${academic.slice(0, 6).join(', ') || '—'}.`, ar: `تنوع ${Math.round(ttr * 100)}%؛ كلمات أقل شيوعاً: ${academic.length}.` })

  const gR: Bi[] = []
  const e = (issues.filter((i) => i.kind !== 'style').length / Math.max(words, 1)) * 100
  let gr = e >= 5 ? 5 : e >= 3 ? 5.5 : e >= 1.5 ? 6 : 6.5
  if (complex >= turns.length * 1.5 && e < 3) gr += 0.5
  gR.push({ en: `${issues.length} grammar issue(s) found in the transcript; ${complex} complex-sentence markers.`, ar: `${issues.length} خطأ نحوي في النص المكتوب؛ ${complex} مؤشر لجمل معقدة.` })

  const enough = words >= 60
  const criteria = [
    { key: 'fc', label: 'Fluency and Coherence', band: enough ? toHalf(clamp(f)) : null, reasons: fc },
    { key: 'lr', label: 'Lexical Resource', band: enough ? toHalf(clamp(l)) : null, reasons: lrR },
    { key: 'gra', label: 'Grammatical Range and Accuracy', band: enough ? toHalf(clamp(gr)) : null, reasons: gR },
    { key: 'p', label: 'Pronunciation', band: null, reasons: [{ en: 'Not assessed. Browser speech recognition returns text only, so pronunciation cannot be evaluated reliably.', ar: 'لم يُقيَّم. التعرف على الكلام في المتصفح يعيد نصاً فقط، لذا لا يمكن تقييم النطق بشكل موثوق.' }] },
  ]
  const scored = criteria.filter((c) => c.band !== null).map((c) => c.band as number)
  const band = scored.length === 3 ? toHalf(scored.reduce((a, b) => a + b, 0) / 3) : null
  return {
    words, wpm, fillers, repeats, shortAnswers, incomplete, issues, ttr, criteria, band,
    note: enough
      ? { en: 'Provisional estimate from 3 of 4 criteria (pronunciation not assessed). Speech-to-text may hide hesitations and mis-hear words, so treat this as guidance, not an examiner score.', ar: 'تقدير مبدئي من 3 معايير من أصل 4 (لم يُقيَّم النطق). قد يُخفي تحويل الكلام إلى نص بعض التردد أو يخطئ في سماع الكلمات، فاعتبره إرشاداً لا درجة ممتحن.' }
      : { en: 'Not enough speech to estimate a band (need at least 60 words).', ar: 'الكلام غير كافٍ لتقدير الدرجة (نحتاج 60 كلمة على الأقل).' },
  }
}
