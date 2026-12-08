import type { Bi } from './types'
import type { State } from './store'
import { KB } from '../data/kb'
import { GRAMMAR } from '../data/grammar'
import { STRATEGIES } from '../data/strategies'
import { VOCAB_BY_WORD, GLOSSARY } from '../data/vocab'
import { SOURCE_BY_ID } from '../data/sources'
import { evaluateWriting } from './writingEval'
import { overview } from './analytics'
import { generate, type GenItem } from './generator'
import { wordCount } from './answer'

export type TutorReply = { text: Bi; refs: string[]; routes: { label: string; route: string }[]; quiz?: GenItem[]; grounded: boolean }

type Doc = { id: string; title: string; text: string; body: Bi; tags: string[]; src: string; official: boolean; route?: string }

const DOCS: Doc[] = [
  ...KB.map((k) => ({ id: k.id, title: k.title, text: (k.title + ' ' + k.tags.join(' ') + ' ' + k.body.en).toLowerCase(), body: k.body, tags: k.tags, src: k.source, official: k.official, route: k.route })),
  ...GRAMMAR.map((g) => ({ id: g.id, title: 'Grammar: ' + g.title, text: (g.title + ' ' + g.en + ' ' + g.formula).toLowerCase(), body: { en: g.en + '\nPattern: ' + g.formula, ar: g.ar }, tags: g.title.toLowerCase().split(/\W+/), src: 'cam-grammar65', official: false, route: 'grammar/' + g.id })),
  ...STRATEGIES.map((s) => ({ id: s.id, title: 'Strategy: ' + s.title, text: (s.title + ' ' + s.measures.en + ' ' + s.steps.map((x) => x.en).join(' ') + ' ' + s.traps.map((t) => t.en).join(' ')).toLowerCase(), body: { en: s.measures.en + '\nSteps: ' + s.steps.map((x, i) => `${i + 1}. ${x.en}`).join(' ') + '\nTiming: ' + s.time.en, ar: s.measures.ar + '\nالخطوات: ' + s.steps.map((x, i) => `${i + 1}. ${x.ar}`).join(' ') + '\nالوقت: ' + s.time.ar }, tags: s.title.toLowerCase().split(/\W+/), src: s.sources[0], official: false, route: 'strategies' })),
]

const AR_MAP: Record<string, string> = { 'وقت': 'time', 'الوقت': 'time', 'درجة': 'band score', 'الدرجة': 'band score', 'كتابة': 'writing', 'الكتابة': 'writing', 'قراءة': 'reading', 'القراءة': 'reading', 'استماع': 'listening', 'الاستماع': 'listening', 'محادثة': 'speaking', 'المحادثة': 'speaking', 'قواعد': 'grammar', 'المبني للمجهول': 'passive', 'الشرط': 'conditionals', 'أدوات التعريف': 'articles', 'نظرة عامة': 'overview', 'تحسين': 'improve', 'أحسن': 'improve', 'معايير': 'criteria', 'تقريب': 'rounding' }

const tok = (s: string) => s.toLowerCase().split(/[^a-z0-9.]+/).filter((t) => t.length > 2 && !['the', 'and', 'how', 'what', 'does', 'can', 'you', 'for', 'with', 'this', 'that', 'are', 'why', 'explain', 'about', 'tell', 'please', 'mean'].includes(t))

export function retrieve(q: string, k = 2): { doc: Doc; score: number }[] {
  let query = q
  for (const [a, e] of Object.entries(AR_MAP)) if (q.includes(a)) query += ' ' + e
  const terms = tok(query)
  if (!terms.length) return []
  return DOCS.map((doc) => {
    let score = 0
    for (const t of terms) {
      if (doc.tags.some((tag) => tag === t || tag.includes(t))) score += 3
      if (doc.title.toLowerCase().includes(t)) score += 2
      else if (doc.text.includes(t)) score += 1
    }
    return { doc, score: score / Math.sqrt(terms.length) }
  })
    .filter((x) => x.score >= 1.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}

export const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s)

function srcLabel(id: string, official: boolean) {
  const s = SOURCE_BY_ID[id]
  return (official ? 'Official IELTS specification — ' : 'Teaching strategy (third-party methodology) — ') + (s ? s.name : id)
}

export function tutorReply(input: string, s: State, ctx?: { title: string; body: string } | null): TutorReply {
  const q = input.trim()
  const lower = q.toLowerCase()

  // 1) Vocabulary lookup
  const vm = lower.match(/(?:what does|meaning of|define|definition of|what is the meaning of)\s+["']?([a-z-]+)["']?/) || q.match(/معنى\s+(?:كلمة\s+)?([A-Za-z-]+)/)
  if (vm) {
    const w = vm[1].toLowerCase()
    const v = VOCAB_BY_WORD[w]
    const gl = GLOSSARY[w]
    if (v) return { grounded: true, refs: ['Vocabulary bank'], routes: [{ label: 'Open in Vocabulary', route: 'vocabulary' }], text: { en: `${v.word} ${v.ipa} (${v.pos}, ${v.cefr}) — ${v.def}.\nSynonyms: ${v.syn.join(', ') || '—'}. Collocations: ${v.colloc.join(', ')}.\nExample: ${v.ex[0]}\nCommon mistake: ${v.mistake.en}\nIELTS use: ${v.ielts}`, ar: `${v.word}: ${v.ar}.\nخطأ شائع: ${v.mistake.ar}` } }
    if (gl) return { grounded: true, refs: ['Passage glossary'], routes: [], text: { en: `${w} (${gl.pos}) — ${gl.def}.`, ar: `${w}: ${gl.ar}.` } }
    return { grounded: false, refs: [], routes: [{ label: 'Use the dictionary lookup (select the word in any passage)', route: 'vocabulary' }], text: { en: `"${w}" is not in the verified vocabulary bank. Select it in a passage to fetch an English definition from the online dictionary, or add it to your Vocabulary Bank with your own definition.`, ar: `كلمة ${w} غير موجودة في بنك المفردات الموثّق. حدّدها في أي نص لجلب تعريفها الإنجليزي من القاموس الإلكتروني، أو أضفها إلى بنك مفرداتك مع تعريفك الخاص.` } }
  }

  // 2) Mistake analysis
  if (/\b(my mistakes|my errors|weak|weakness|what should i (study|practi[cs]e)|analy[sz]e my)\b/.test(lower) || /أخطائي|ضعفي|نقاط ضعف|ماذا أدرس/.test(q)) {
    const open = s.mistakes.filter((m) => !m.resolved)
    if (!open.length) return { grounded: true, refs: ['Your Mistake Notebook'], routes: [{ label: 'Take the diagnostic', route: 'diagnostic' }], text: { en: 'You have no unresolved mistakes recorded yet. Complete a practice test or the diagnostic so I can analyse real data.', ar: 'لا توجد أخطاء غير محلولة مسجلة بعد. أكمل اختباراً تدريبياً أو الاختبار التشخيصي لأتمكن من تحليل بيانات حقيقية.' } }
    const byCat: Record<string, number> = {}
    open.forEach((m) => (byCat[m.category] = (byCat[m.category] || 0) + m.count))
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const lessons = Array.from(new Set(open.map((m) => m.lessonId).filter(Boolean) as string[])).slice(0, 3)
    const o = overview(s)
    return {
      grounded: true, refs: ['Your Mistake Notebook', 'Your attempt history'],
      routes: [{ label: 'Revise mistakes', route: 'mistakes' }, ...lessons.map((l) => ({ label: 'Lesson: ' + (GRAMMAR.find((g) => g.id === l)?.title || l), route: 'grammar/' + l }))],
      text: {
        en: `From your recorded work, your most frequent problem areas are: ${top.map(([c, n]) => `${c} (${n})`).join(', ')}.\nEstimated bands so far — Listening ${o.L.band ?? '—'}, Reading ${o.R.band ?? '—'}, Writing ${o.W.band ?? '—'}, Speaking ${o.S.band ?? '—'} (estimates, not official).\nRecommendation: revise the top category in the Mistake Notebook first, then complete the linked lessons.`,
        ar: `بحسب عملك المسجل، أكثر المجالات التي تخطئ فيها: ${top.map(([c, n]) => `${c} (${n})`).join('، ')}.\nالتوصية: راجع الفئة الأولى في دفتر الأخطاء أولاً، ثم أكمل الدروس المرتبطة.`,
      },
    }
  }

  // 3) Quiz generation
  if (/\b(quiz|test me|practice questions|exercises? on)\b/.test(lower) || /اختبرني|تمارين|اختبار قصير/.test(q)) {
    const g = GRAMMAR.find((l) => lower.includes(l.title.toLowerCase().split(' ')[0].toLowerCase()) || l.title.toLowerCase().split(/\W+/).some((w) => w.length > 5 && lower.includes(w)))
    const vocab = /vocab|word|مفردات|كلمات/.test(lower + q)
    const level = (s.practiceLevel[vocab ? 'vocabulary' : 'grammar'] as 1 | 2 | 3) || 2
    let { items } = generate({ skill: vocab ? 'vocabulary' : 'grammar', topic: g && !vocab ? g.id : 'any', format: 'mcq', difficulty: level, count: 3 })
    if (items.length < 3) items = [...items, ...generate({ skill: 'grammar', topic: 'any', format: 'mcq', difficulty: level, count: 6 }).items.filter((x) => !items.some((y) => y.prompt === x.prompt))].slice(0, 3)
    return { grounded: true, refs: ['Validated exercise bank'], routes: [{ label: 'More in Practice Center', route: 'practice' }], quiz: items, text: { en: `Here is a 3-question ${vocab ? 'vocabulary' : g ? g.title : 'grammar'} quiz from the validated bank. Choose an answer to see the explanation.`, ar: `إليك اختباراً قصيراً من 3 أسئلة من بنك التمارين الموثّق. اختر إجابة لترى الشرح.` } }
  }

  // 4) Essay review (long input)
  if (wordCount(q) >= 80 && !/\?$/.test(q)) {
    const ev = evaluateWriting(q, { kind: 2, keywords: [], type: 'opinion' })
    return {
      grounded: true, refs: ['Rule-based writing evaluator'], routes: [{ label: 'Full analysis in Writing workspace', route: 'writing' }],
      text: {
        en: `Heuristic estimate ≈ Band ${ev.band} (not an examiner score). ${ev.words} words, ${ev.paragraphs} paragraph(s).\n${ev.criteria.map((c) => `${c.label}: ${c.band}`).join(' · ')}\nDetected issues: ${ev.issues.slice(0, 5).map((i) => `"${i.text}"${i.suggestion ? ' → "' + i.suggestion + '"' : ''}`).join('; ') || 'none detected by the rules'}.\nNext step: ${ev.recommendations[0]?.en}`,
        ar: `تقدير آلي ≈ ${ev.band} (ليس درجة ممتحن). ${ev.recommendations[0]?.ar || ''}\nللتحليل الكامل مع تظليل الأخطاء افتح مساحة الكتابة.`,
      },
    }
  }

  // 5) Context-aware explanation
  const query = /\b(this|it|explain)\b/.test(lower) && ctx ? q + ' ' + ctx.title + ' ' + ctx.body : q
  const hits = retrieve(query)
  if (ctx && /\b(this|explain|why)\b/.test(lower) && !hits.length) {
    return { grounded: true, refs: ['Context from: ' + ctx.title], routes: [], text: { en: `Here is the explanation attached to "${ctx.title}":\n${ctx.body}`, ar: 'هذا هو الشرح المرفق بالعنصر الذي أرسلته. اطلب «اختبرني» لتمارين مشابهة.' } }
  }
  if (hits.length) {
    const main = hits[0].doc
    return {
      grounded: true,
      refs: hits.map((h) => srcLabel(h.doc.src, h.doc.official)),
      routes: hits.filter((h) => h.doc.route).map((h) => ({ label: 'Open: ' + h.doc.title, route: h.doc.route as string })),
      text: { en: main.title + '\n' + main.body.en + (hits[1] ? `\n\nRelated: ${hits[1].doc.title}` : ''), ar: main.body.ar },
    }
  }
  return {
    grounded: false, refs: [], routes: [{ label: 'Exam Strategies', route: 'strategies' }, { label: 'Grammar curriculum', route: 'grammar' }],
    text: { en: 'I do not have a verified answer for that in the knowledge base, so I will not guess. Try asking about a question type (e.g. "TRUE vs NOT GIVEN"), a grammar topic (e.g. "passive voice"), scoring ("how is the overall band rounded?"), a word ("what does mitigate mean"), "analyse my mistakes", or "quiz me on conditionals".', ar: 'لا أملك إجابة موثّقة عن ذلك في قاعدة المعرفة، لذا لن أخمّن. جرّب السؤال عن نوع سؤال (مثل الفرق بين FALSE وNOT GIVEN)، أو موضوع قواعد (مثل المبني للمجهول)، أو طريقة حساب الدرجة، أو معنى كلمة، أو «حلّل أخطائي»، أو «اختبرني».' },
  }
}
