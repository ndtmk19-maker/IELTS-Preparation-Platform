import type { PlanTask, Profile, Skill } from './types'
import type { State } from './store'
import { weakestSkills } from './analytics'
import { GRAMMAR } from '../data/grammar'
import { READING } from '../data/reading'
import { LISTENING } from '../data/listening'
import { TASK1, TASK2 } from '../data/writing'
import { uid } from './answer'

type Block = { skill: PlanTask['skill']; title: string; minutes: number; route: string; why: string }

function dateAdd(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Builds a day-by-day plan. Weak skills get more slots; intensive plans favour high-impact exam technique. */
export function generatePlan(s: State, profile: Profile, days: number): { tasks: PlanTask[]; intensive: boolean } {
  const intensive = days <= 14
  const weak = weakestSkills(s)
  const mistakeLessons = Array.from(new Set(s.mistakes.filter((m) => !m.resolved && m.lessonId).map((m) => m.lessonId as string)))
  const grammarQueue = [...mistakeLessons, ...GRAMMAR.filter((g) => !s.grammar[g.id]?.mastered).map((g) => g.id)].filter((v, i, a) => a.indexOf(v) === i)
  const budget = Math.max(15, profile.dailyMinutes)
  const tasks: PlanTask[] = []
  let gi = 0

  const skillBlock = (skill: Skill, day: number): Block => {
    switch (skill) {
      case 'reading': {
        const p = READING[day % READING.length]
        return { skill, title: `Reading: "${p.title}" (practice mode)`, minutes: 20, route: `reading/${p.id}`, why: 'Reading is a priority skill for you; untimed practice with evidence review builds accuracy first.' }
      }
      case 'listening': {
        const p = LISTENING[day % LISTENING.length]
        return { skill, title: `Listening Part ${p.part}: ${p.title}`, minutes: 15, route: `listening/${p.id}`, why: 'Listening practice with transcript review.' }
      }
      case 'writing': {
        const t2 = day % 2 === 0
        const t = t2 ? TASK2[day % TASK2.length] : TASK1[day % TASK1.length]
        return { skill, title: `Writing Task ${t2 ? 2 : 1}: ${'topic' in t ? t.topic : t.title}`, minutes: t2 ? 40 : 20, route: `writing/${t.id}`, why: 'Writing is assessed on four criteria; regular evaluated practice targets your weakest one.' }
      }
      case 'speaking':
        return { skill, title: day % 2 ? 'Speaking: Cue Card Practice (Part 2)' : 'Speaking: Part 1 + Part 3 session', minutes: 15, route: 'speaking', why: 'Speaking fluency improves with frequent short sessions.' }
      default:
        return { skill: 'grammar', title: 'Grammar', minutes: 15, route: 'grammar', why: '' }
    }
  }

  for (let d = 0; d < days; d++) {
    const blocks: Block[] = []
    const left = days - d
    if (intensive && left === 1 && days > 1) {
      blocks.push({ skill: 'strategy', title: 'Final review: exam strategies & timing for every section', minutes: 20, route: 'strategies', why: 'The day before the exam: consolidate technique, avoid new material.' })
      blocks.push({ skill: 'strategy', title: 'Revise your Mistake Notebook (top recurring errors)', minutes: 15, route: 'mistakes', why: 'Reviewing known errors is the highest-impact activity at this stage.' })
    } else if (days >= 3 && (left === 2 || (days >= 14 && d > 0 && d % 7 === 6))) {
      blocks.push({ skill: 'mock', title: 'Full mock examination (Listening, Reading, Writing)', minutes: 150, route: 'mock', why: 'Scheduled mock to measure progress under exam conditions.' })
    } else if (days === 1) {
      blocks.push({ skill: 'strategy', title: 'Exam strategies: timing, question-type traps', minutes: 15, route: 'strategies', why: 'With one day left, technique gives the fastest gains.' })
      blocks.push(skillBlock('listening', 0))
      blocks.push({ skill: 'reading', title: 'Timed Reading passage (exam mode)', minutes: 20, route: 'reading/r-bees', why: 'Rehearse timing.' })
      blocks.push({ skill: 'writing', title: 'Plan (do not write) three Task 2 essays', minutes: 15, route: 'writing', why: 'Planning practice improves Task Response quickly.' })
      blocks.push({ skill: 'speaking', title: 'Speaking warm-up: one cue card', minutes: 10, route: 'speaking', why: 'Warm up fluency.' })
    } else {
      // weighting: weakest gets daily slot, others rotate
      blocks.push(skillBlock(weak[0], d))
      blocks.push(skillBlock(weak[1 + (d % 3)], d))
      if (!intensive || d % 2 === 0) {
        const lessonId = grammarQueue[gi++ % Math.max(1, grammarQueue.length)]
        const lesson = GRAMMAR.find((g) => g.id === lessonId)
        if (lesson) blocks.push({ skill: 'grammar', title: `Grammar: ${lesson.title}`, minutes: 15, route: `grammar/${lesson.id}`, why: mistakeLessons.includes(lesson.id) ? 'Recommended because of mistakes recorded in your work.' : 'Next lesson in the curriculum.' })
      }
      blocks.push({ skill: 'vocabulary', title: 'Vocabulary: flashcard review + 5 new words', minutes: 10, route: 'flashcards', why: 'Daily spaced repetition keeps new words in long-term memory.' })
      if (intensive) blocks.unshift({ skill: 'strategy', title: 'Question-type strategy (one per day)', minutes: 10, route: 'strategies', why: 'Intensive mode prioritises exam technique.' })
    }
    // trim to budget (keep at least one block; mocks exceed budget intentionally)
    let used = 0
    const chosen = blocks.filter((b, i) => {
      if (i === 0 || b.skill === 'mock') { used += b.minutes; return true }
      if (used + b.minutes <= budget * 1.15) { used += b.minutes; return true }
      return false
    })
    chosen.forEach((b) => tasks.push({ id: uid('t'), day: d + 1, date: dateAdd(d), skill: b.skill as PlanTask['skill'], title: b.title, minutes: b.minutes, route: b.route, done: false, why: b.why }))
  }
  return { tasks, intensive }
}
