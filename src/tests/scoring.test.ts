import { describe, expect, it } from 'vitest'
import { combineWriting, overallBand, rawToBand, roundOverall, bandToCefr } from '../lib/scoring'
import { isCorrect, wordCount } from '../lib/answer'
import { review, newCard } from '../lib/srs'

describe('official anchor points (ielts.org scoring page)', () => {
  it('listening anchors', () => {
    expect(rawToBand(16, 'listening')).toBe(5)
    expect(rawToBand(23, 'listening')).toBe(6)
    expect(rawToBand(30, 'listening')).toBe(7)
    expect(rawToBand(35, 'listening')).toBe(8)
  })
  it('academic reading anchors', () => {
    expect(rawToBand(15, 'reading')).toBe(5)
    expect(rawToBand(23, 'reading')).toBe(6)
    expect(rawToBand(30, 'reading')).toBe(7)
    expect(rawToBand(35, 'reading')).toBe(8)
  })
  it('is monotonic', () => {
    for (let r = 1; r <= 40; r++) expect(rawToBand(r, 'reading')).toBeGreaterThanOrEqual(rawToBand(r - 1, 'reading'))
  })
  it('scales partial tests to 40', () => {
    expect(rawToBand(10, 'reading', 13)).toBe(rawToBand(31, 'reading'))
  })
})

describe('overall rounding rule', () => {
  it('rounds .25 up to .5 and .75 up to whole', () => {
    expect(roundOverall(6.25)).toBe(6.5)
    expect(roundOverall(6.75)).toBe(7)
    expect(roundOverall(6.125)).toBe(6)
    expect(roundOverall(6.625)).toBe(6.5)
  })
  it('matches the ielts.org worked example', () => {
    expect(overallBand([6.5, 6.5, 5, 7])).toBe(6.5)
  })
  it('requires four bands', () => {
    expect(overallBand([6, 6, null, 6])).toBeNull()
  })
  it('weights writing task 2 double', () => {
    expect(combineWriting(5, 7)).toBe(6.5) // (5+14)/3 = 6.33 → 6.5
    expect(combineWriting(null, 6)).toBe(6)
  })
  it('maps CEFR', () => {
    expect(bandToCefr(6)).toBe('B2')
    expect(bandToCefr(7)).toBe('C1')
    expect(bandToCefr(null)).toBe('Not enough data')
  })
})

describe('answer checking', () => {
  it('is case/punctuation insensitive', () => expect(isCorrect(' Hollow Stems. ', ['hollow stems'])).toBe(true))
  it('enforces word limits', () => expect(isCorrect('the hollow stems', ['the hollow stems'], 2)).toBe(false))
  it('rejects empty', () => expect(isCorrect('', ['x'])).toBe(false))
  it('counts words', () => expect(wordCount('One two  three\nfour')).toBe(4))
})

describe('spaced repetition', () => {
  it('grows intervals on success and resets on failure', () => {
    let c = newCard({ deck: 'd', front: 'f', back: 'b' })
    c = review(c, 4, 0)
    expect(c.interval).toBe(1)
    c = review(c, 4, 0)
    expect(c.interval).toBe(3)
    c = review(c, 4, 0)
    expect(c.interval).toBeGreaterThan(3)
    c = review(c, 0, 0)
    expect(c.reps).toBe(0)
    expect(c.lapses).toBe(1)
    expect(c.ease).toBeGreaterThanOrEqual(1.3)
  })
})
