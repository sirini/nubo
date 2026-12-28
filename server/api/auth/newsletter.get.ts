// 메일 속 링크로 들어온 사람은 로그인하지 않았을 수 있어 세션 없이 넘긴다.
export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  return proxyRequest(event, `${config.apiBaseInternal}/auth/newsletter${getRequestURL(event).search}`)
})
