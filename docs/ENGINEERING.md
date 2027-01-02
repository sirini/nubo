# 코드를 고칠 때의 규칙

어기면 조용히 틀리거나 보안이 약해지는 것만 적는다. API는 [`API_CONTRACT_V1.md`](API_CONTRACT_V1.md), 스킨은 [`SKIN_CUSTOMIZATION.md`](SKIN_CUSTOMIZATION.md)에 있다.

## 두 저장소 공통

- 권한은 GOAPI가 마지막에 판단한다. 다른 회원, 다른 게시판, 비밀글의 번호로 요청하는 시험을 넣는다.
- 응답에는 필드를 더하기만 한다. GOAPI를 먼저 배포해도 기존 웹과 모바일 앱이 동작해야 한다.
- DB는 더하는 변경만 `InstallSchema`에 넣고, 여러 번 실행해도 안전하게 한다. 새 표는 회원 탈퇴(`DeleteAccount`)와 게시판 삭제에도 반영한다.
- 새 문구는 한국어와 영어를 함께 넣는다.
- 본문에 새 표시를 더하면 GOAPI `initSanitizePolicy()`와 웹 `useSanitize.ts`를 함께 고친다. 모바일 앱이 읽는 모양인지도 본다. `sanitizeSimpleHtml`의 결과는 DOMPurify와 같아야 한다.

## GOAPI

- 핸들러의 오류는 `utils.Fail(c, err, code)`로 돌려준다. `utils.Err(c, err.Error(), …)`는 DB 오류 원문을 화면에 내보낸다.
- 새 관리 요청은 `staffRoutes`에 적기 전까지 최고 관리자만 쓴다.
- 분류를 바꾸는 코드는 글쓰기(`postCategoryTx`)와 같은 순서로 분류를 먼저 잠근다. 분류 순서는 어디서나 `sort, uid`다.
- 글을 고치거나 상태·게시판을 바꾸는 코드는 `postsChanged`를 부른다. 검색이 찾은 글 번호를 5분 동안 기억한다.
- 게시판 설정과 권한은 `internal/changes`가, 회원·차단·배지·알림은 `pkg/models/table_version.go`가 메모리에 둔다. 새 표를 기억하려면 `tableVersions`에 이름을 더하고 `remember`를 쓴다. DB를 직접 고치면 늦어도 1분 안에 반영된다.
- 공지가 있으면 쪽마다 글이 그만큼 적게 온다. 웹은 `boardPageCount`로만 쪽 수를 센다.
- 그룹과 익명 게시판의 글이 새지 않도록, 새 조회는 `API_CONTRACT_V1.md`의 해당 규칙을 따른다.

## 웹

- 화면을 그릴 때의 조회는 `useSsrFetch()`를 쓰고 `server/utils/ssrFetch.ts`의 목록에 더한다. 그 결과는 반응형이 아니므로 서버에서 고친 값이 `computed`에 따라오지 않는다.
- 비회원 화면은 `server/middleware/page-cache.ts`가 저장했다가 다시 쓴다. 로그인 쿠키가 있는 요청에는 쓰지 않는다. Nuxt의 `swr`·`isr`는 회원에게 비회원 화면을 줄 수 있어 쓰지 않는다.
- 단추, 아이콘, 아바타, 닫힌 팝업의 여는 단추는 서버에서 `app/ssr/fastRender.ts`가 바로 그린다. 이 부품의 템플릿을 바꾸면 함께 바꾼다. `NUBO_FAST_RENDER=0`으로 끄고 비교한다.
- 라이브러리를 올린 뒤 빌드 기록에 "모양이 바뀌어"라는 경고가 나오면 `nuxt.config.ts`의 `serverPatches`를 새 코드에 맞춘다.
- 공용 확인 창은 닫힌 다음에 `confirm`을 보낸다. 닫힐 때 고른 값을 비우지 않는다.
- 첫 칸이 새로운 주소를 만들면 `server/utils/importedLink.ts`의 `OWN_PAGES`에 더한다. 옮겨 온 사이트의 예전 주소로 읽히지 않게 한다.
- 새 스킨에 넣을 부품
  - 목록: `BoardListFooter`, `BoardListChoices`, `PostMarks`
  - 글 보기: `NearbyPosts`, `PostEdited`, `PostFollowUp`. 첨부 목록을 직접 그리면 `DownloadCount`
  - 글쓰기: `DraftBox`, 댓글: `CommentMore`
  - 주소는 `postUrl`과 `listUrl`로 만들고, 메뉴는 `useNuboLayoutContext()`에서 받는다

## 실행 환경

- 운영 사이트 세 곳은 CPU가 오래돼 Node로 실행한다(2026-12-28). Bun과 Node 모두에서 동작해야 한다.
- 웹은 `NODE_ENV=production`으로 실행한다. 빠지면 vee-validate가 폼을 계속 붙잡아 메모리가 늘다가 멈춘다. `npm run build && npm run test:ssr-memory`로 확인한다.
- 익명 게시판을 켠 사이트는 v2.9.0 이전으로 되돌리지 않는다. 이름이 남는 게시판이 된다.

## 의존성

의존성을 바꾼 뒤에는 Node 22의 npm으로도 `npm ci`가 되는지 확인한다. 릴리스 빌드가 그 버전을 쓴다.

| 고정한 것 | 까닭 |
|---|---|
| `@unovis/*` 1.6.7 | 1.8.0은 관리 화면의 서버 그리기가 실패한다. 딸려 오는 MapLibre 2의 보안 경고가 남아 있으며 지도 기능은 쓰지 않는다 |
| `zod` 3 | `@vee-validate/zod` 4가 Zod 4를 지원하지 않는다. 큰 목록 검증의 메모리 경고가 남아 있다 |
| `@nuxt/test-utils` 4.1.0, `h3` 1 | 새 버전의 H3 2와 지금 Nitro의 H3 1이 시험에서 부딪친다 |
| `@types/node` 24.13.3 | 새 타입이 `node-mock-http`와 맞지 않는다 |
| `eslint-plugin-vue` 10.10.0 | 새 버전이 기존의 빈 슬롯을 모두 위반으로 본다 |
