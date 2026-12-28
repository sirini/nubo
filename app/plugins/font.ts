import pretendard from "~/assets/css/pretendard.css?url"

// 본문 글꼴의 조각 목록. 모든 화면이 쓰지만 잘 바뀌지 않으므로 따로 두어 브라우저가 오래 간직하게 한다.
export default defineNuxtPlugin(() => {
  useHead({ link: [{ rel: "stylesheet", href: pretendard }] })
})
