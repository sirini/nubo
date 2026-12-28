import type { Ref } from "vue"

type PopupFamily = "alert-dialog" | "dialog" | "dropdown-menu" | "popover" | "sheet" | "tooltip"
type PopupQueue = { waiting: Ref<boolean>[]; started: boolean }
type PopupApp = ReturnType<typeof useNuxtApp> & { _nuboPopups?: PopupQueue }

// 한 번에 이만큼만 붙이고 브라우저에 차례를 넘긴다.
const SLICE = 8

const whenIdle = (run: () => void) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 200 }) : setTimeout(run, 1)

/** 기다리는 팝업을 화면이 멈추지 않을 만큼씩 나누어 붙인다. 누르거나 자판을 쓰면 남은 것을 바로 모두 붙인다. */
const preparePopups = (queue: PopupQueue) => {
  const finish = () => {
    for (const ready of queue.waiting.splice(0)) ready.value = true
    window.removeEventListener("pointerdown", finish, true)
    window.removeEventListener("keydown", finish, true)
  }
  const next = async () => {
    const until = performance.now() + SLICE
    while (queue.waiting.length && performance.now() < until) {
      queue.waiting.shift()!.value = true
      await nextTick()
    }
    if (queue.waiting.length) whenIdle(next)
    else finish()
  }
  window.addEventListener("pointerdown", finish, true)
  window.addEventListener("keydown", finish, true)
  void next()
}

const keyOf = (family: PopupFamily) => `nubo-popup-${family}`

const createReady = (): Ref<boolean> => {
  const nuxtApp = useNuxtApp() as PopupApp
  const ready = ref(import.meta.client && !nuxtApp.isHydrating)
  if (import.meta.server || ready.value) return ready
  const queue = (nuxtApp._nuboPopups ??= { waiting: [], started: false })
  queue.waiting.push(ready)
  if (!queue.started) {
    queue.started = true
    onNuxtReady(() => {
      queue.started = false
      preparePopups(queue)
    })
  }
  return ready
}

/**
 * 메뉴, 팝오버, 창, 툴팁이 실제로 동작할 준비가 되었는지 알려 준다. 팝업의 가장 바깥 부품이 부른다.
 *
 * 닫혀 있는 팝업은 여는 버튼만 보이지만, 팝업 부품은 서버에서 그리기에 무겁고 댓글마다 여러 개씩 들어간다.
 * 그래서 서버와 하이드레이션 중에는 여는 버튼만 그리고, 화면이 준비되면 팝업을 나누어 붙인다.
 * 화면을 옮겨 다닐 때는 처음부터 준비된 상태다.
 */
export const usePopupRoot = (family: PopupFamily): Readonly<Ref<boolean>> => {
  const ready = createReady()
  provide(keyOf(family), ready)
  return ready
}

/** 팝업의 안쪽 부품이 바깥 부품과 같은 때에 바뀌게 한다. */
export const usePopupReady = (family: PopupFamily): Readonly<Ref<boolean>> =>
  inject<Ref<boolean> | undefined>(keyOf(family), undefined) ?? createReady()
