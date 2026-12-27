type Query = Record<string, unknown>

// 화면마다 지금 읽고 있는 자료. 같은 자료를 두 곳에서 부르면 한 번만 읽는다.
const loading = new WeakMap<object, Map<string, Promise<unknown>>>()

/**
 * 화면을 그릴 때 한 번 읽는 조회. 서버가 읽은 결과를 브라우저가 이어 쓰고, 그 뒤에 부르면 새로 읽는다.
 * useFetch와 달리 다시 읽기, 상태 추적 같은 기능이 없어 서버가 화면을 훨씬 가볍게 그린다. 그런 기능이 필요하면 useFetch를 쓴다.
 * 읽지 못하면 null을 돌려준다.
 */
export const usePageData = () => {
  const nuxtApp = useNuxtApp()
  const baseURL = useRuntimeConfig().public.apiBase
  const fetcher = useSsrFetch()

  return <T>(path: string, query?: Query): Promise<T | null> => {
    const key = `page:${path}${query ? JSON.stringify(query) : ""}`
    const saved = nuxtApp.payload.data
    if ((import.meta.server || nuxtApp.isHydrating) && key in saved) return Promise.resolve(saved[key] as T | null)

    const current = loading.get(nuxtApp) ?? new Map<string, Promise<unknown>>()
    loading.set(nuxtApp, current)
    const found = current.get(key)
    if (found) return found as Promise<T | null>
    const request = (fetcher(path, { baseURL, method: "GET", query }) as Promise<unknown>)
      .catch((error: unknown) => {
        console.error(`Failed to load ${path}:`, error instanceof Error ? error.message : error)
        return null
      })
      .then((data) => {
        current.delete(key)
        if (import.meta.server) saved[key] = data
        return data
      })
    current.set(key, request)
    return request as Promise<T | null>
  }
}
