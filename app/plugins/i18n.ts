import { DEFAULT_LOCALE, matchSupportedLocale, parseAcceptLanguage } from "~/locales"

export default defineNuxtPlugin(() => {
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
  } else if (import.meta.client) {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
    let detected = null
    for (const candidate of candidates) {
      detected = matchSupportedLocale(candidate)
      if (detected) break
    }
    if (detected) {
      locale.value = detected
    }
  }

  useHead({
    htmlAttrs: {
      lang: () => localeDef.value.htmlLang,
      dir: () => localeDef.value.dir || "ltr",
    },
  })
})
