export const FIELD_KINDS = ["text", "textarea", "number", "url", "email", "date", "select", "checkbox"] as const
export type FieldKind = (typeof FIELD_KINDS)[number]

// 게시판이 글을 쓸 때 더 받는 항목. uid가 0이면 아직 저장하지 않은 것이다.
export type BoardField = {
  uid: number
  name: string
  kind: FieldKind
  options: string[]
  hint: string
  required: boolean
}

// 글에 적은 값. 여러 개를 고른 항목은 줄바꿈으로 나뉜다.
export type PostField = Pick<BoardField, "uid" | "name" | "kind"> & { value: string }

export type Poll = {
  question: string
  // 한 사람이 고를 수 있는 개수
  max: number
  // 끝나는 시각. 0이면 끝나지 않는다.
  ends: number
  closed: boolean
  choices: { uid: number; label: string; votes: number }[]
  voters: number
  mine: number[]
}

export type PollForm = { question: string; choices: string[]; max: number; ends: number }
export type PollParam = PollForm & { remove?: boolean }

export const POLL_CHOICES = { min: 2, max: 20 }
export const emptyPoll = (): PollForm => ({ question: "", choices: ["", ""], max: 1, ends: 0 })

export const pollFormOf = (poll: Poll): PollForm => ({
  question: recoverChars(poll.question),
  choices: poll.choices.map((choice) => recoverChars(choice.label)),
  max: poll.max,
  ends: poll.ends,
})

// 빈 보기를 빼고 보낼 모양으로 바꾼다. 아직 다 적지 않았거나 같은 보기가 있으면 null이다.
export const pollParamOf = (form: PollForm): PollParam | null => {
  const question = form.question.trim()
  const choices = form.choices.map((choice) => choice.trim().replace(/\s+/g, " ")).filter(Boolean)
  if (!question || choices.length < POLL_CHOICES.min || new Set(choices).size < choices.length) return null
  return { question, choices, max: Math.min(Math.max(1, form.max), choices.length), ends: form.ends }
}
