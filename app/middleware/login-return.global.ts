import { returnPath } from "~/utils/returnPath"

/**
 * 로그인이나 가입 화면으로 갈 때 보던 화면의 주소를 붙인다. 어느 스킨의 로그인 단추를 눌러도 보던 곳으로 돌아온다.
 * 로그인과 가입 화면을 오가는 동안에는 처음 주소를 이어 준다.
 */
export default defineNuxtRouteMiddleware((to, from) => {
  if ((to.path !== "/auth/login" && to.path !== "/auth/join") || to.query.redirect !== undefined || to.fullPath === from.fullPath) return
  const redirect = returnPath(from.path.startsWith("/auth/") ? from.query.redirect : from.fullPath)
  if (redirect) return navigateTo({ path: to.path, query: { ...to.query, redirect }, hash: to.hash })
})
