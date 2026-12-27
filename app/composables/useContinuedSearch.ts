import { toast } from "vue-sonner"

// 이어서 찾는 사이 다른 방문자가 기다리지 않게 쉬는 시간과, 포기하는 시간(밀리초)
const PAUSE = 100
const LIMIT = 60_000

// 드문 말을 찾을 때 서버는 먼저 찾은 글만 준다. 오래된 글까지 다 찾을 때까지 이어서 묻고 찾는 대로 보여 준다.
// ask는 새 결과를 화면에 반영하고, 더 물을 것이 없으면 false를 돌려준다.
export const useContinuedSearch = () => {
  const { t } = useI18n()

  return async (found: () => number, ask: () => Promise<boolean>, signal: AbortSignal) => {
    const id = "continued-search"
    const deadline = Date.now() + LIMIT
    do {
      toast.loading(t(found() > 0 ? "board.searchContinues" : "board.searchStillLooking"), { id })
      await new Promise((resolve) => setTimeout(resolve, PAUSE))
    } while (!signal.aborted && (await ask().catch(() => false)) && !signal.aborted && Date.now() < deadline)
    toast.dismiss(id)
  }
}
