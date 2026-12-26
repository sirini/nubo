import type { ItemLink, ItemQuestion } from "~/types/item"
import { recoverChars } from "~/composables/useUtils"

// 이름에 브랜드가 이미 들어 있으면 두 번 쓰지 않는다.
export const itemTitle = (item: Pick<ItemLink, "name" | "brand">): string => {
  const name = recoverChars(item.name)
  const brand = recoverChars(item.brand)
  return !brand || name.toLowerCase().startsWith(brand.toLowerCase()) ? name : `${brand} ${name}`
}

// 관리 화면에서 질문을 한 줄에 하나씩 "쓰는 곳: 집, 회사"로 적는다.
export const parseQuestions = (text: string): ItemQuestion[] =>
  text.split("\n").flatMap((line) => {
    const [name = "", ...rest] = line.split(/[:：]/)
    const options = rest.join(":").split(",").map((option) => option.trim()).filter(Boolean)
    return line.trim() ? [{ name: name.trim(), options: [...new Set(options)] }] : []
  })

export const formatQuestions = (questions: ItemQuestion[]): string =>
  questions.map(({ name, options }) => `${recoverChars(name)}: ${options.map(recoverChars).join(", ")}`).join("\n")

// "2026-03"은 연도와 달로, "2026"은 연도만 보여 준다.
export const formatBought = (bought: string, locale: string): string => {
  const [year, month] = bought.split("-").map(Number)
  if (!year) return ""
  const options: Intl.DateTimeFormatOptions = month ? { year: "numeric", month: "long" } : { year: "numeric" }
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(Date.UTC(year, (month || 1) - 1, 1))
}

export const satisfactionKeys = [
  "itemReview.satisfaction1",
  "itemReview.satisfaction2",
  "itemReview.satisfaction3",
  "itemReview.satisfaction4",
  "itemReview.satisfaction5",
] as const
