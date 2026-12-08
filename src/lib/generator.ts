import type { Bi } from './types'
import { GRAMMAR, type GEx } from '../data/grammar'
import { VOCAB, type Word } from '../data/vocab'
import { normalize, shuffle } from './answer'

export type GenItem = GEx & { id: string; source: string; topic: string; word?: string }

export type GenConfig = {
  skill: 'grammar' | 'vocabulary'
  topic: string // lesson id / vocab category / 'any'
  format: string // exercise format or 'any'
  difficulty: 1 | 2 | 3
  count: number
  seed?: number
}

export type ValidationReport = { passed: number; rejected: { prompt: string; reason: string }[] }

function blank(sentence: string, word: string): string | null {
  const re = new RegExp(`\\b${word.replace(/[-]/g, '\\-')}\\w*`, 'i')
  if (!re.test(sentence)) return null
  return sentence.replace(re, '______')
}

const bi = (en: string, ar: string): Bi => ({ en, ar })

/** Template-driven vocabulary item generation from the validated word bank. */
export function vocabItems(words: Word[], pool: Word[], seed: number): GenItem[] {
  const out: GenItem[] = []
  const rnd = (arr: Word[], n: number, not: Word) =>
    shuffle(arr.filter((x) => x.word !== not.word && x.pos.split('/')[0] === not.pos.split('/')[0]), seed + n).slice(0, n)
  words.forEach((wd, i) => {
    const same = pool.filter((p) => p.cat === wd.cat)
    const distract = rnd(same.length >= 4 ? same : pool, 3, wd)
    const opts = (xs: string[]) => shuffle(xs, seed + i)
    // definition MCQ
    out.push({ id: `v-def-${wd.word}`, kind: 'mcq', level: 1, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Which word means: "${wd.def}"?`, options: opts([wd.word, ...distract.map((d) => d.word)]), answer: [wd.word], explain: bi(`"${wd.word}" (${wd.pos}) means ${wd.def}. Example: ${wd.ex[0]}`, `كلمة ${wd.word} تعني «${wd.ar}». مثال: ${wd.ex[0]}`) })
    // context gap
    const g = blank(wd.ex[0], wd.word.split(' ')[0])
    if (g) out.push({ id: `v-ctx-${wd.word}`, kind: 'gap', level: 2, source: 'vocab', topic: wd.cat, word: wd.word, prompt: g + `  (hint: ${wd.pos}, starts with "${wd.word[0]}")`, answer: [wd.word, ...wd.family.map((f) => f.split(' ')[0]).filter((f) => f !== '—')], explain: bi(`The sentence needs "${wd.word}": ${wd.def}.`, `الجملة تحتاج كلمة ${wd.word} بمعنى «${wd.ar}».`) })
    // synonym
    if (wd.syn.length) {
      const synWrong = shuffle(pool.filter((p) => p.cat !== wd.cat && !wd.syn.includes(p.word)), seed + i).slice(0, 3).map((p) => p.word)
      out.push({ id: `v-syn-${wd.word}`, kind: 'mcq', level: 2, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Choose the closest synonym of "${wd.word}".`, options: opts([wd.syn[0], ...synWrong]), answer: [wd.syn[0]], explain: bi(`"${wd.syn[0]}" is a synonym of "${wd.word}". Paraphrasing with synonyms is essential in IELTS Reading and Writing.`, `${wd.syn[0]} مرادف لـ ${wd.word}. إعادة الصياغة بالمرادفات أساسية في القراءة والكتابة.`) })
    }
    // antonym
    if (wd.ant.length) {
      const wrong = shuffle([...wd.syn, ...distract.map((d) => d.word)], seed).slice(0, 3)
      if (wrong.length >= 2) out.push({ id: `v-ant-${wd.word}`, kind: 'mcq', level: 2, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Choose the opposite of "${wd.word}".`, options: opts([wd.ant[0], ...wrong]), answer: [wd.ant[0]], explain: bi(`The opposite of "${wd.word}" is "${wd.ant[0]}".`, `عكس ${wd.word} هو ${wd.ant[0]}.`) })
    }
    // collocation
    const col = wd.colloc.find((c) => c.toLowerCase().includes(wd.word.toLowerCase().split(' ')[0]) && c.split(' ').length > 1)
    if (col) {
      const other = col.replace(new RegExp(wd.word.split(' ')[0] + '\\w*', 'i'), '').trim()
      if (other) out.push({ id: `v-col-${wd.word}`, kind: 'gap', level: 3, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Complete the collocation: ${col.replace(other, '______')}`, answer: [other], explain: bi(`Common collocation: "${col}". Learning words in chunks makes writing more natural.`, `متلازمة شائعة: ${col}. تعلّم الكلمات في مجموعات يجعل كتابتك أكثر طبيعية.`) })
    }
    // translation (Arabic → English)
    out.push({ id: `v-tr-${wd.word}`, kind: 'mcq', level: 1, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Which English word matches the Arabic: «${wd.ar}»?`, options: opts([wd.word, ...distract.map((d) => d.word)]), answer: [wd.word], explain: bi(`«${wd.ar}» = ${wd.word} — ${wd.def}.`, `«${wd.ar}» تعني ${wd.word}.`) })
    // word family
    const fam = wd.family.find((f) => /\((n|v|adj|adv)\.\)/.test(f))
    if (fam) {
      const [form, tag] = [fam.split(' ')[0], fam.match(/\((\w+)\.\)/)![1]]
      const label = ({ n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' } as Record<string, string>)[tag]
      out.push({ id: `v-fam-${wd.word}`, kind: 'gap', level: 3, source: 'vocab', topic: wd.cat, word: wd.word, prompt: `Word family: write the ${label} form of "${wd.word}".`, answer: [form], explain: bi(`${label} of "${wd.word}" → "${form}". Using the right word form is part of Lexical Resource.`, `صيغة ${label} من ${wd.word} هي ${form}.`) })
    }
  })
  return out
}

export function validateItem(it: GenItem, seen: Set<string>): string | null {
  if (!it.prompt.trim()) return 'empty prompt'
  if (!it.answer.length || !it.answer[0].trim()) return 'no answer key'
  const key = normalize(it.prompt)
  if (seen.has(key)) return 'duplicate prompt'
  if (it.kind === 'mcq' || it.kind === 'identify') {
    if (!it.options || it.options.length < 2) return 'too few options'
    const norm = it.options.map(normalize)
    if (new Set(norm).size !== norm.length) return 'duplicate options'
    const hits = norm.filter((o) => it.answer.map(normalize).includes(o)).length
    if (hits !== 1) return 'answer not uniquely in options'
  }
  if (it.kind === 'gap' && it.prompt.includes('______') === false && !/write|complete/i.test(it.prompt)) return 'gap missing'
  if (!it.explain.en || !it.explain.ar || !/[\u0600-\u06FF]/.test(it.explain.ar)) return 'missing bilingual explanation'
  // near-duplicate: identical answers on same word/format already accepted
  return null
}

export function generate(cfg: GenConfig): { items: GenItem[]; report: ValidationReport } {
  const seed = cfg.seed ?? Math.random()
  let pool: GenItem[] = []
  if (cfg.skill === 'grammar') {
    const lessons = cfg.topic === 'any' ? GRAMMAR : GRAMMAR.filter((l) => l.id === cfg.topic)
    pool = lessons.flatMap((l) => l.exercises.map((e, i) => ({ ...e, id: `${l.id}-${i}`, source: 'grammar', topic: l.title })))
  } else {
    const words = cfg.topic === 'any' ? VOCAB : VOCAB.filter((v) => v.cat === cfg.topic)
    pool = vocabItems(words, VOCAB, seed)
  }
  if (cfg.format !== 'any') pool = pool.filter((p) => p.kind === cfg.format)
  // adaptive difficulty: prefer target level, fill with neighbours
  const ranked = shuffle(pool, seed).sort((a, b) => Math.abs(a.level - cfg.difficulty) - Math.abs(b.level - cfg.difficulty))
  const seen = new Set<string>()
  const seenWordFormat = new Set<string>()
  const items: GenItem[] = []
  const report: ValidationReport = { passed: 0, rejected: [] }
  for (const it of ranked) {
    if (items.length >= cfg.count) break
    const wf = it.word ? it.word + '|' + it.prompt.slice(0, 12) : ''
    const reason = validateItem(it, seen) || (wf && seenWordFormat.has(wf) ? 'too similar' : null)
    if (reason) {
      report.rejected.push({ prompt: it.prompt, reason })
      continue
    }
    seen.add(normalize(it.prompt))
    if (wf) seenWordFormat.add(wf)
    items.push(it)
    report.passed++
  }
  return { items: shuffle(items, seed + 1), report }
}

export function checkGrammarAnswer(it: GEx, given: string): boolean {
  const g = normalize(given)
  if (!g) return false
  return it.answer.some((a) => normalize(a) === g)
}
