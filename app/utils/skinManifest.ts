import type { AdminSkinInfo } from "~/types/admin"

export type SkinManifest = Omit<AdminSkinInfo, "type">

const isText = (value: unknown): value is string => typeof value === "string" && value.length > 0
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)
const isPath = (value: unknown) => typeof value === "string" && /^\/[\w/-]+$/.test(value)
const isVersion = (value: unknown) => typeof value === "string" && /^\d+\.\d+\.\d+$/.test(value)
const isList = (value: unknown, check: (item: unknown) => boolean) => Array.isArray(value) && value.every(check)

// 모든 화면이 읽는 코드라서 검사 라이브러리 없이 확인한다.
const rules: Record<string, (value: unknown) => boolean> = {
  key: (value) => typeof value === "string" && /^[a-z0-9_-]{3,80}$/.test(value),
  name: isText,
  version: isVersion,
  author: isText,
  website: (value) => typeof value === "string" && URL.canParse(value),
  description: isText,
  preview: isText,
  screenshots: (value) => value === undefined || (isList(value, isText) && (value as unknown[]).length <= 9),
  features: (value) => isList(value, (item) => typeof item === "string"),
  // 홈 스킨이 pages/에 둔 화면 가운데 메뉴에 보일 것
  menu: (value) =>
    value === undefined || isList(value, (item) => isObject(item) && isPath(item.path) && isObject(item.label) && Object.values(item.label).every(isText)),
  // 사이트맵에 넣을 홈 스킨 화면의 주소. 제목을 함께 적으면 /llms.txt에도 나온다.
  sitemap: (value) =>
    value === undefined ||
    isList(value, (item) => isPath(item) || (isObject(item) && isPath(item.path) && isText(item.title) && (item.text === undefined || typeof item.text === "string"))),
  min_nubo_version: isVersion,
}

/** skin.json의 형식을 확인하고, 잘못된 첫 항목을 설명한다. 문제가 없으면 undefined. */
export const checkSkinManifest = (value: unknown): string | undefined => {
  if (!isObject(value)) return "객체가 아닙니다"
  const wrong = Object.keys(rules).find((key) => !rules[key]!(value[key]))
  return wrong && `${wrong} 값이 올바르지 않습니다`
}
