import type { Card } from './types'

const DAY = 86400000

/** SM-2 variant. grade: 0 again, 3 hard, 4 good, 5 easy */
export function review(card: Card, grade: 0 | 3 | 4 | 5, now = Date.now()): Card {
  let { ease, interval, reps, lapses } = card
  if (grade < 3) {
    reps = 0
    lapses += 1
    interval = 0
    ease = Math.max(1.3, ease - 0.2)
    return { ...card, ease, interval, reps, lapses, due: now + 10 * 60000 }
  }
  reps += 1
  if (reps === 1) interval = 1
  else if (reps === 2) interval = grade === 3 ? 2 : 3
  else interval = Math.round(interval * ease * (grade === 3 ? 0.8 : grade === 5 ? 1.3 : 1))
  ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)))
  return { ...card, ease, interval, reps, lapses, due: now + interval * DAY }
}

export function newCard(p: Partial<Card> & { front: string; back: string; deck: string }): Card {
  return {
    id: 'c_' + Math.random().toString(36).slice(2, 10),
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    due: Date.now(),
    created: Date.now(),
    ...p,
  }
}

export function mastery(card: Card): 'new' | 'learning' | 'review' | 'mastered' {
  if (card.reps === 0 && card.lapses === 0) return 'new'
  if (card.interval >= 21) return 'mastered'
  if (card.interval >= 3) return 'review'
  return 'learning'
}
