// Nitro는 요청마다 설정 전체를 복제하고 환경 변수를 다시 읽는다. 환경 변수는 실행 중에 바뀌지 않는다.
// 앱이 요청마다 고치는 것은 app과 public의 바로 아래 값뿐이므로(app/plugins/runtime-paths.ts) 거기까지만 복사한다.
export default defineNitroPlugin((nitroApp) => {
  const shared = useRuntimeConfig()
  nitroApp.hooks.hook("request", (event) => {
    event.context.nitro ??= { errors: [] }
    event.context.nitro.runtimeConfig ??= { ...shared, app: { ...shared.app }, public: { ...shared.public } }
  })
})
