import type { H3Event } from "h3"

type DirectFetch = (request: unknown, options: unknown, original: typeof $fetch) => Promise<unknown>

/**
 * 화면을 그릴 때 쓰는 조회용 $fetch.
 * 서버에서는 /api를 다시 거치지 않고 GOAPI를 바로 읽으며(server/utils/ssrFetch.ts), 바로 읽을 수 없는 요청은 평소처럼 보낸다.
 * 브라우저에서는 보통의 $fetch와 같다.
 */
export const useSsrFetch = (): typeof $fetch => {
  const requestFetch = useRequestFetch() as typeof $fetch
  if (import.meta.client) return requestFetch
  const event = useRequestEvent() as unknown as H3Event | undefined
  const direct = event?.context?.directFetch as DirectFetch | undefined
  if (!direct) return requestFetch
  return ((request: unknown, options: unknown) => direct(request, options, requestFetch)) as typeof $fetch
}
