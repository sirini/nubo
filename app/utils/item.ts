import type { ItemLink } from "~/types/item"
import { recoverChars } from "~/composables/useUtils"

// 이름에 브랜드가 이미 들어 있으면 두 번 쓰지 않는다.
export const itemTitle = (item: Pick<ItemLink, "name" | "brand">): string => {
  const name = recoverChars(item.name)
  const brand = recoverChars(item.brand)
  return !brand || name.toLowerCase().startsWith(brand.toLowerCase()) ? name : `${brand} ${name}`
}
