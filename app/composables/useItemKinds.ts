import type { ItemKind } from "~/types/item"

// 아이템 종류는 거의 바뀌지 않으므로 한 번 불러와 메뉴·글쓰기·목록 화면이 함께 쓴다.
export const useItemKinds = () => {
  const kinds = useState<ItemKind[]>("item-kinds", () => [])
  const loaded = useState("item-kinds-loaded", () => false)
  const hasItems = computed(() => kinds.value.some((kind) => kind.itemCount > 0))

  const loadKinds = async (force = false) => {
    if (loaded.value && !force) return
    try {
      const response = await useItem().loadKinds()
      if (response.success) kinds.value = response.result ?? []
      loaded.value = true
    } catch {
      // 아이템 API가 없는 예전 GOAPI에서는 아이템 기능을 숨긴다.
      loaded.value = true
    }
  }

  return { kinds, hasItems, loadKinds }
}
