import {
  DEFAULT_LOCALE,
  LOCALE_REGISTRY,
  getLocaleDefinition,
  loadLocale,
  matchSupportedLocale,
  resolveMessage,
  type MessageKey,
  type SupportedLocale,
} from "~/locales"

export const LOCALE_COOKIE_KEY = "nubo-locale"

// 서버에서는 요청 하나의 언어가 하나뿐이므로 부품마다 쿠키를 다시 읽지 않고 같은 것을 쓴다.
const perRequest = new WeakMap<object, ReturnType<typeof createI18n>>()

export const useI18n = () => {
  if (import.meta.client) return createI18n()
  const nuxtApp = useNuxtApp()
  let i18n = perRequest.get(nuxtApp)
  if (!i18n) perRequest.set(nuxtApp, (i18n = createI18n()))
  return i18n
}

const createI18n = () => {
  const config = useRuntimeConfig()
  const defaultLocale = matchSupportedLocale(String(config.public.defaultLocale || "")) ?? DEFAULT_LOCALE

  const localeCookie = useCookie<string>(LOCALE_COOKIE_KEY, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  })

  const locale = useState<SupportedLocale>(
    "nubo-locale-state",
    () => matchSupportedLocale(localeCookie.value) ?? defaultLocale,
  )

  const localeDef = computed(() => getLocaleDefinition(locale.value))

  const t = (key: MessageKey, params?: Record<string, string | number>): string => {
    return resolveMessage(locale.value, key, params)
  }

  const setLocale = async (
    nextLocale: string,
    options: { syncServer?: boolean } = {},
  ): Promise<boolean> => {
    const matched = matchSupportedLocale(nextLocale)
    if (!matched) return false

    // 언어팩을 받지 못하면 지금 언어를 그대로 쓴다.
    const ready = await loadLocale(matched).then(() => true, () => false)
    if (!ready) return false
    locale.value = matched
    localeCookie.value = matched

    if (import.meta.client && options.syncServer !== false) {
      const authStore = useAuthStore()
      if (authStore.isLoggedIn) {
        authStore.user.locale = matched
        try {
          await useAuth().updateMyLocale(matched)
        } catch {
          // Keep immediate local switch even if background server sync fails
        }
      }
    }
    return true
  }

  /**
   * 로그인 또는 세션 복원(/auth/load) 직후 서버의 user.locale과 클라이언트를 동기화합니다.
   * - 서버에 저장된 선호 언어가 있으면 그 값으로 즉시 전환합니다.
   * - 서버 선호 언어가 비어 있고 클라이언트에서 실행 중이면 현재 선택 언어를 서버에 저장합니다.
   */
  const syncLocaleFromUser = async (userLocale?: string | null) => {
    const serverMatched = matchSupportedLocale(userLocale)
    if (serverMatched) {
      await loadLocale(serverMatched)
      locale.value = serverMatched
      localeCookie.value = serverMatched
      return
    }
    if (import.meta.client && locale.value) {
      const authStore = useAuthStore()
      if (authStore.isLoggedIn) {
        authStore.user.locale = locale.value
        try {
          await useAuth().updateMyLocale(locale.value)
        } catch {
          // Non-fatal background sync
        }
      }
    }
  }

  return {
    locale,
    localeCookie,
    localeDef,
    availableLocales: LOCALE_REGISTRY,
    t,
    setLocale,
    syncLocaleFromUser,
  }
}
