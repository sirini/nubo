import type { Pinia } from "pinia"
import { changedStores, copyDefaults } from "~/ssr/storePayload"
import type { StoreDefaults } from "~/ssr/storePayload"

// 처음 상태가 로그인한 회원에 따라 다른 저장소는 늘 싣는다.
const PERSONAL = new Set(["auth"])
const defaults: StoreDefaults = new Map()

export default defineNuxtPlugin({
  name: "nubo-store-payload",
  dependsOn: ["pinia"],
  setup(nuxtApp) {
    const pinia = nuxtApp.$pinia as Pinia
    pinia.use(({ store }) => {
      if (defaults.has(store.$id) || PERSONAL.has(store.$id)) return
      const copy = copyDefaults(store.$state)
      if (copy !== undefined) defaults.set(store.$id, copy)
    })
    nuxtApp.hook("app:rendered", () => {
      nuxtApp.payload.pinia = changedStores(toRaw(pinia.state.value), defaults)
    })
  },
})
