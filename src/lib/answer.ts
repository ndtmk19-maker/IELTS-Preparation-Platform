export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[.,;:!?"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function wordCount(s: string): number {
  const t = s.trim()
  if (!t) return 0
  return t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

/** IELTS-style check: case-insensitive, alternative spellings via accepted list, numbers allowed as digits. */
export function isCorrect(given: string, accepted: string[], wordLimit?: number): boolean {
  const g = normalize(given)
  if (!g) return false
  if (wordLimit && wordCount(g) > wordLimit) return false
  return accepted.some((a) => {
    const n = normalize(a)
    if (n === g) return true
    // optional articles at start ("the library" vs "library") are accepted only if the key allows it
    return false
  })
}

export function letter(i: number): string {
  return String.fromCharCode(65 + i)
}

export function shuffle<T>(arr: T[], seed = Math.random()): T[] {
  const a = arr.slice()
  let s = Math.floor(seed * 2 ** 31) || 1
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function uid(p = 'id'): string {
  return p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
