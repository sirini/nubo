import { renderDirect, renderFast } from "~/ssr/fastRender"

// Vue 서버 렌더러가 부품을 그리기 전에 이 함수를 먼저 부른다(nuxt.config.ts의 fastRenderPlugin).
// NUBO_FAST_RENDER=0이면 모든 부품을 Vue가 그대로 그린다. 두 결과를 비교할 때 쓴다.
if (process.env.NUBO_FAST_RENDER !== "0") {
  Object.assign(globalThis, { __nuboRenderFast: renderFast, __nuboRenderDirect: renderDirect })
}

export default defineNuxtPlugin(() => {})
