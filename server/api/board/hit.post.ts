import { AUTH_KEY } from "~/types/common"
import { postJson } from "~~/server/utils/goapi"

// 조회 수만 올린다. 화면에 보이는 내용을 바꾸는 요청이 아니므로 저장한 화면은 그대로 둔다.
export default defineEventHandler(async (event) => {
  const { id, postUid } = (await readBody<{ id?: string; postUid?: number }>(event)) ?? {}
  const token = getCookie(event, AUTH_KEY)
  const { status, body } = await postJson(
    `${useRuntimeConfig().apiBaseInternal}/board/hit`,
    token ? { Authorization: `Bearer ${token}` } : {},
    { id: String(id ?? ""), postUid: Number(postUid) || 0 },
    5000,
  )
  setResponseStatus(event, status)
  setHeader(event, "content-type", "application/json")
  return body
})
