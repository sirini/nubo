import { DEFAULT_LOCALE, LOCALE_REGISTRY, loadLocale, matchSupportedLocale, parseAcceptLanguage } from "~/locales"

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig()
  const { locale, localeCookie, localeDef } = useI18n()

  const cookieLocale = matchSupportedLocale(localeCookie.value)
  if (cookieLocale) {
    locale.value = cookieLocale
  } else if (import.meta.server) {
    const headers = useRequestHeaders(["accept-language"])
    const detected = parseAcceptLanguage(headers["accept-language"])
    const fallback = matchSupportedLocale(String(config.public.defaultLocale || "")) ?? DEFAULT_LOCALE
    locale.value = detected ?? fallback
  }

  // 화면을 그리기 전에 쓸 언어를 읽는다. 서버는 회원마다 언어가 다를 수 있으므로 모두 읽어 둔다.
  if (import.meta.server) {
    await Promise.all(LOCALE_REGISTRY.map((item) => loadLocale(item.code)))
    // 브라우저가 스크립트를 실행한 뒤에야 언어팩을 찾지 않도록 미리 받게 한다.
    nuxtApp.hook("app:rendered", ({ ssrContext }) => {
      ssrContext?.modules?.add(`locales/${locale.value}.ts`)
    })
  } else {
    await loadLocale(locale.value)
  }

  nuxtApp.runWithContext(() => useHead({
    htmlAttrs: {
      lang: () => localeDef.value.htmlLang,
      dir: () => localeDef.value.dir || "ltr",
    },
  }))
})
