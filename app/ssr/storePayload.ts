import { shouldHydrate } from "pinia"
import { isRef, toRaw } from "vue"

// 저장소 이름마다 만들어진 직후의 상태. 요청과 관계없이 같은 값만 둔다.
export type StoreDefaults = Map<string, unknown>

const plain = (value: unknown): unknown => toRaw(isRef(value) ? value.value : value)

const isRecord = (value: object) => {
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

// 화면이 그려지는 동안 바뀌지 않게 따로 복사한다. 날짜나 Map처럼 단순한 값이 아니면 undefined를 돌려준다.
export function copyDefaults(value: unknown): unknown {
  const source = plain(value)
  if (typeof source !== "object" || source === null)
    return typeof source === "function" ? undefined : source
  if (Array.isArray(source)) {
    const items = source.map(copyDefaults)
    return items.some((item, index) => item === undefined && source[index] !== undefined)
      ? undefined
      : items
  }
  if (!isRecord(source)) return undefined
  const copy: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(source)) {
    copy[key] = copyDefaults(item)
    if (copy[key] === undefined && plain(item) !== undefined) return undefined
  }
  return copy
}

export function isUntouched(value: unknown, saved: unknown): boolean {
  const current = plain(value)
  if (Object.is(current, saved)) return true
  if (
    typeof current !== "object" ||
    typeof saved !== "object" ||
    current === null ||
    saved === null
  )
    return false
  if (Array.isArray(current)) {
    return (
      Array.isArray(saved) &&
      current.length === saved.length &&
      current.every((item, index) => isUntouched(item, saved[index]))
    )
  }
  if (Array.isArray(saved) || !isRecord(current)) return false
  const keys = Object.keys(current)
  if (keys.length !== Object.keys(saved).length) return false
  return keys.every(
    (key) =>
      key in saved &&
      isUntouched(
        (current as Record<string, unknown>)[key],
        (saved as Record<string, unknown>)[key],
      ),
  )
}

// 서버가 손대지 않은 저장소는 브라우저가 스스로 똑같이 만든다. 화면마다 싣지 않는다.
export function changedStores(
  state: Record<string, unknown>,
  defaults: StoreDefaults,
): Record<string, unknown> {
  const changed: Record<string, unknown> = {}
  for (const id in state) {
    const store = toRaw(state[id]) as Record<string, unknown>
    if (defaults.has(id) && isUntouched(store, defaults.get(id))) continue
    const values: Record<string, unknown> = {}
    // Pinia는 값만 있어도 자기 ref에 옮겨 담는다. 브라우저가 스스로 정하는 값(skipHydrate)은 표시를 남긴다.
    for (const key in store)
      values[key] = shouldHydrate(store[key]) ? plain(store[key]) : store[key]
    changed[id] = values
  }
  return changed
}
