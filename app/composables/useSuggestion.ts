import type { MessageKey } from "~/locales"
import type { Resp } from "~/types/common"
import { SUGGESTION_KIND, SUGGESTION_STATUS, type Suggestion, type SuggestionBoard, type SuggestionInput, type SuggestionKind, type SuggestionList, type SuggestionStatus } from "~/types/suggestion"

export const SUGGESTION_KIND_LABEL: Record<SuggestionKind, MessageKey> = {
  [SUGGESTION_KIND.FIX]: "suggestion.kindFix",
  [SUGGESTION_KIND.NOTE]: "suggestion.kindNote",
  [SUGGESTION_KIND.NEW]: "suggestion.kindNew",
}
export const SUGGESTION_STATUS_LABEL: Record<SuggestionStatus, MessageKey> = {
  [SUGGESTION_STATUS.PENDING]: "suggestion.statusPending",
  [SUGGESTION_STATUS.ACCEPTED]: "suggestion.statusAccepted",
  [SUGGESTION_STATUS.APPLIED]: "suggestion.statusApplied",
  [SUGGESTION_STATUS.DECLINED]: "suggestion.statusDeclined",
}

/** 회원이 어떤 화면에 대해 보내는 제안. 화면에는 SuggestionBox를 놓는다. */
export const useSuggestion = () => {
  const { reqDelete, reqGet, reqPost, reqPut } = useApi()
  const requestFetch = useSsrFetch()
  const config = useRuntimeConfig()
  return {
    loadBoard: (target: string) => requestFetch<Resp<SuggestionBoard>>("/suggestion/list", { baseURL: config.public.apiBase, query: { target } }),
    loadMine: () => reqGet<Resp<Suggestion[]>>("/suggestion/mine", {}),
    send: (input: SuggestionInput) => reqPost<Resp<Suggestion>>("/suggestion/save", input),
    remove: (uid: number) => reqDelete<Resp<null>>("/suggestion/remove", { uid }),
    loadList: (status: SuggestionStatus, page: number) => reqGet<Resp<SuggestionList>>("/admin/suggestion/list", { status, page }),
    review: (uid: number, status: SuggestionStatus, answer: string) => reqPut<Resp<null>>("/admin/suggestion/review", { uid, status, answer }),
    loadSetting: () => reqGet<Resp<{ enabled: boolean }>>("/admin/suggestion/setting", {}),
    saveSetting: (enabled: boolean) => reqPut<Resp<{ enabled: boolean }>>("/admin/suggestion/setting", { enabled }),
  }
}
