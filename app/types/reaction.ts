// 화면에 보여 주는 순서. DB 저장 코드는 GOAPI가 따로 관리하므로 순서를 바꿔도 된다.
export const REACTIONS = [
  "like", "thumbsup", "love", "laugh", "wow",
  "clap", "celebrate", "fire", "perfect", "best",
  "support", "thanks", "coffee", "idea", "camera",
  "rocket", "eyes", "hmm", "sad", "facepalm",
] as const

export type Reaction = (typeof REACTIONS)[number]

export type ReactionCounts = Record<Reaction, number>

export type ReactionState = {
  reactions: ReactionCounts
  myReaction: Reaction | null
}

const mapReactions = (count: (item: Reaction) => number) => {
  const counts = {} as ReactionCounts
  for (const item of REACTIONS) counts[item] = count(item)
  return counts
}

/** 개수표를 "like3,sad1"처럼 줄인다. 하나도 없으면 "-". 개수표가 아니거나 모양이 다르면 false. */
export const packReactions = (value: unknown): string | false => {
  if (!value || typeof value !== "object" || !("facepalm" in value) || !("like" in value)) return false
  const counts = value as ReactionCounts
  if (Object.keys(counts).length !== REACTIONS.length) return false
  const left: string[] = []
  for (const item of REACTIONS) {
    if (!Number.isSafeInteger(counts[item]) || counts[item] < 0) return false
    if (counts[item]) left.push(item + counts[item])
  }
  return left.join() || "-"
}

export const unpackReactions = (text: string): ReactionCounts => {
  const counts = emptyReactions()
  for (const part of text.split(",")) {
    const [, item, count] = part.match(/^([a-z]+)(\d+)$/) ?? []
    if (item && item in counts) counts[item as Reaction] = Number(count)
  }
  return counts
}

export const emptyReactions = (): ReactionCounts => mapReactions(() => 0)

export const REACTION_STATE: ReactionState = { reactions: emptyReactions(), myReaction: null }

// 이름은 locales의 reaction.<종류>에 있다.
export const REACTION_ICONS: Record<Reaction, string> = {
  like: "❤️",
  thumbsup: "👍",
  love: "😍",
  laugh: "😂",
  wow: "😮",
  clap: "👏",
  celebrate: "🎉",
  fire: "🔥",
  perfect: "💯",
  best: "🙌",
  support: "🫂",
  thanks: "🙏",
  coffee: "☕",
  idea: "💡",
  camera: "📸",
  rocket: "🚀",
  eyes: "👀",
  hmm: "🤔",
  sad: "😢",
  facepalm: "🤦",
}

// 구 GOAPI 응답(reactions 필드 없음)에서도 기존 like/liked를 이전해 표시가 0/null로 깨지지 않게 한다.
export const normalizeReactionState = (
  state: (Partial<ReactionState> & { like?: number; liked?: boolean }) | null | undefined,
): ReactionState => {
  const counts: Partial<ReactionCounts> = state?.reactions ?? { like: state?.like }
  let myReaction: Reaction | null =
    state?.myReaction && REACTIONS.includes(state.myReaction) ? state.myReaction : null
  if (!state?.reactions && myReaction === null && state?.liked === true) myReaction = "like"
  return {
    reactions: mapReactions((item) => Math.max(0, Number(counts[item]) || 0)),
    myReaction,
  }
}

export const reactionAfterTransition = (
  state: ReactionState,
  next: Reaction | null,
): ReactionState => {
  if (state.myReaction === next) return state
  const reactions = { ...state.reactions }
  if (state.myReaction) reactions[state.myReaction] = Math.max(0, reactions[state.myReaction] - 1)
  if (next) reactions[next] += 1
  return { reactions, myReaction: next }
}
