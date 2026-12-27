import { $fetch } from "ofetch"

// GOAPI가 알려 주는 "내용이 바뀐 횟수". 저장해 둔 화면과 자료를 다시 써도 되는지 이 값으로 판단한다.
// NUBO 웹을 거친 변경은 바로, 앱처럼 GOAPI에 직접 보낸 변경은 최대 CHECK_INTERVAL 안에 알아챈다.
const CHECK_INTERVAL = 1000

let version: string | null = null
let checkedAt = 0
let checking: Promise<string | null> | null = null
let changes = 0

/** 다음 요청이 새 번호를 확인하게 한다. */
export const markContentChanged = () => {
  changes++
  checkedAt = 0
  checking = null
}

/** 현재 번호. 확인할 수 없으면(예전 GOAPI, 연결 실패) null이고, 이때는 아무것도 저장하거나 다시 쓰지 않는다. */
export const contentVersion = async (apiBase: string): Promise<string | null> => {
  if (checkedAt && Date.now() - checkedAt < CHECK_INTERVAL) return version
  if (checking) return checking
  const startedAt = changes
  const request: Promise<string | null> = $fetch<string, "text">(`${apiBase}/home/content-version`, {
    responseType: "text",
    timeout: 1000,
    retry: 0,
  })
    .then((value) => (/^[\w-]{3,80}$/.test(value) ? value : null))
    .catch(() => null)
    .then((value) => {
      // 확인하는 사이에 내용이 바뀌었으면 이 결과를 다음 요청에 물려주지 않는다.
      if (startedAt === changes) {
        version = value
        checkedAt = Date.now()
        checking = null
      }
      return value
    })
  checking = request
  return request
}
