import type { Resp } from "~/types/common"
import type { PostFollowUp, PostReminder } from "~/types/followup"

export const useFollowUp = () => {
  const { reqGet, reqPut } = useApi()
  return {
    loadFollowUp: (postUid: number) => reqGet<Resp<PostFollowUp>>("/board/followup", { postUid }),
    loadReminders: () => reqGet<Resp<PostReminder[]>>("/board/reminder/list", {}),
    // remindAt이 0이면 걸어 둔 알림을 지운다.
    saveReminder: (postUid: number, remindAt: number) =>
      reqPut<Resp<null>>("/board/reminder", { postUid, remindAt }),
    saveSpotlight: (postUid: number, on: boolean) =>
      reqPut<Resp<PostFollowUp>>("/board/spotlight", { postUid, on }),
  }
}
