import { packReactions, unpackReactions } from "~/types/reaction"

// 화면 자료에 글마다 리액션 스무 종류의 개수를 0까지 모두 적지 않고, 남긴 것만 적는다.
export default definePayloadPlugin(() => {
  definePayloadReducer("Reactions", packReactions)
  definePayloadReviver("Reactions", unpackReactions)
})
