// Score conversion grounded on the anchor points published at
// ielts.org/take-a-test/your-results/ielts-scoring-in-detail (verified):
// Listening 16→5, 23→6, 30→7, 35→8; Academic Reading 15→5, 23→6, 30→7, 35→8.
// Intermediate half-bands are interpolated; IELTS notes the exact marks vary by test version.

type Row = [minRaw: number, band: number]

export const LISTENING_TABLE: Row[] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5],
  [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
]
export const READING_TABLE: Row[] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5],
  [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
]

export function rawToBand(raw: number, skill: 'listening' | 'reading', outOf = 40): number {
  const scaled = outOf === 40 ? raw : Math.round((raw / Math.max(1, outOf)) * 40)
  const table = skill === 'listening' ? LISTENING_TABLE : READING_TABLE
  for (const [min, band] of table) if (scaled >= min) return band
  return 0
}

/** Official rule: average of four, rounded to nearest half; .25 rounds up to .5, .75 up to next whole. */
export function roundOverall(avg: number): number {
  const whole = Math.floor(avg)
  const frac = +(avg - whole).toFixed(4)
  if (frac < 0.25) return whole
  if (frac < 0.75) return whole + 0.5
  return whole + 1
}

export function overallBand(bands: (number | null | undefined)[]): number | null {
  const v = bands.filter((b): b is number => typeof b === 'number')
  if (v.length !== 4) return null
  return roundOverall(v.reduce((a, b) => a + b, 0) / 4)
}

/** Round a criterion average down to the nearest half band (examiner bands are whole/half). */
export function toHalf(x: number): number {
  return Math.max(0, Math.min(9, Math.floor(x * 2) / 2))
}

/**
 * Writing: IELTS states Task 2 carries more weight than Task 1. The widely used
 * weighting is Task 2 = 2x Task 1; treated here as an assumption and documented.
 */
export function combineWriting(t1: number | null, t2: number | null): number | null {
  if (t1 == null && t2 == null) return null
  if (t1 == null) return t2
  if (t2 == null) return t1
  return roundOverall((t1 + 2 * t2) / 3)
}

export function bandToCefr(band: number | null): string {
  if (band == null) return 'Not enough data'
  if (band >= 8.5) return 'C2'
  if (band >= 7) return 'C1'
  if (band >= 5.5) return 'B2'
  if (band >= 4) return 'B1'
  if (band >= 3) return 'A2'
  return 'A1'
}

export function percentToBand(pct: number): number {
  // used for grammar/vocab items, mapped onto the reading table as an indicator only
  return rawToBand(Math.round(pct * 40), 'reading')
}
