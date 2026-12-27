import { createPinia, defineStore, setActivePinia, skipHydrate } from "pinia"
import { describe, expect, it } from "vitest"
import { reactive, ref, toRaw } from "vue"
import { changedStores, copyDefaults, isUntouched } from "~/ssr/storePayload"
import type { StoreDefaults } from "~/ssr/storePayload"

const sample = () => ({
  list: ref<{ uid: number; tags: string[] }[]>([]),
  form: ref({ title: "", at: 0 }),
  open: ref(false),
  found: ref<string | null>(null),
})

describe("store payload", () => {
  it("recognizes a store nobody changed", () => {
    const saved = copyDefaults(sample())
    expect(isUntouched(sample(), saved)).toBe(true)
    expect(isUntouched(reactive(sample()), saved)).toBe(true)
  })

  it.each([
    [
      "a flag",
      (store: ReturnType<typeof sample>) => {
        store.open.value = true
      },
    ],
    [
      "a list",
      (store: ReturnType<typeof sample>) => {
        store.list.value.push({ uid: 1, tags: [] })
      },
    ],
    [
      "a nested field",
      (store: ReturnType<typeof sample>) => {
        store.form.value.at = 1
      },
    ],
    [
      "null to undefined",
      (store: ReturnType<typeof sample>) => {
        store.found.value = undefined as never
      },
    ],
    [
      "an extra key",
      (store: ReturnType<typeof sample>) => {
        Object.assign(store.form.value, { more: undefined })
      },
    ],
  ])("notices a change in %s", (_, change) => {
    const saved = copyDefaults(sample())
    const store = sample()
    change(store)
    expect(isUntouched(store, saved)).toBe(false)
  })

  it("keeps the copy apart from the store", () => {
    const store = sample()
    const saved = copyDefaults(store)
    store.list.value.push({ uid: 1, tags: [] })
    expect(saved).toEqual({ list: [], form: { title: "", at: 0 }, open: false, found: null })
  })

  it("does not guess about values it cannot compare", () => {
    expect(copyDefaults({ at: new Date(0) })).toBeUndefined()
    expect(copyDefaults({ items: [new Map()] })).toBeUndefined()
    expect(isUntouched({ at: new Date(0) }, { at: {} })).toBe(false)
  })

  it("restores the same state in the browser", () => {
    const useQuiet = defineStore("quiet", sample)
    const useBusy = defineStore("busy", () => ({
      ...sample(),
      draft: skipHydrate(ref<string | null>("mine")),
    }))
    const defaults: StoreDefaults = new Map()
    const server = createPinia()
    setActivePinia(server)
    const quiet = useQuiet()
    const busy = useBusy()
    for (const store of [quiet, busy]) defaults.set(store.$id, copyDefaults(store.$state))
    busy.list = [{ uid: 7, tags: ["a"] }]
    busy.form.title = "제목"
    busy.draft = null
    const sent = changedStores(toRaw(server.state.value), defaults)
    expect(Object.keys(sent)).toEqual(["busy"])

    const browser = createPinia()
    // Nuxt는 skipHydrate 표시가 있는 값을 undefined로 되살린다.
    browser.state.value = JSON.parse(
      JSON.stringify({ busy: { ...(sent.busy as object), draft: undefined } }),
    )
    setActivePinia(browser)
    expect(useQuiet().$state).toEqual(quiet.$state)
    const restored = useBusy()
    expect(restored.list).toEqual([{ uid: 7, tags: ["a"] }])
    expect(restored.form.title).toBe("제목")
    expect(restored.draft).toBe("mine")
    restored.list.push({ uid: 8, tags: [] })
    expect(browser.state.value.busy?.list).toHaveLength(2)
  })
})
