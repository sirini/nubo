import type { Ref } from "vue"

/**
 * 메뉴, 팝오버, 창, 툴팁이 실제로 동작할 준비가 되었는지 알려 준다.
 *
 * 닫혀 있는 팝업은 여는 버튼만 보이지만, 팝업 부품은 서버에서 그리기에 무겁고 댓글마다 여러 개씩 들어간다.
 * 그래서 서버와 하이드레이션 중에는 여는 버튼만 그리고, 화면이 준비되면 모든 팝업을 한 번에 붙인다.
 * 화면을 옮겨 다닐 때는 처음부터 준비된 상태다.
 */
export const usePopupReady = (): Readonly<Ref<boolean>> => {
  const nuxtApp = useNuxtApp() as ReturnType<typeof useNuxtApp> & { _nuboPopupReady?: Ref<boolean> }
  if (nuxtApp._nuboPopupReady) return nuxtApp._nuboPopupReady
  const ready = ref(import.meta.client && !nuxtApp.isHydrating)
  nuxtApp._nuboPopupReady = ready
  if (import.meta.client && !ready.value) {
    onNuxtReady(() => {
      ready.value = true
    })
  }
  return ready
}
