import type { Bi, Group, Question, QType } from '../lib/types'

export function q(
  n: number,
  type: QType,
  prompt: string,
  answer: string | string[],
  evidence: string,
  en: string,
  ar: string,
  extra: { options?: string[]; paraphrase?: string; distractor?: string } = {},
): Question {
  return {
    id: 'q' + n,
    n,
    type,
    prompt,
    answer: Array.isArray(answer) ? answer : [answer],
    evidence,
    paraphrase: extra.paraphrase || '',
    distractor: extra.distractor,
    options: extra.options,
    explain: { en, ar } as Bi,
  }
}

export function g(id: string, type: QType, instructions: string, questions: Question[], rest: Partial<Group> = {}): Group {
  return { id, type, instructions, questions, ...rest }
}

export const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN']
export const YNNG = ['YES', 'NO', 'NOT GIVEN']
