# NUBO API contract v1

기준일: 2026-09-03
기준 구현: NUBO `main`, GOAPI `5b17f51`

이 문서는 현재 구현된 v1 계약을 설명한다. 이상적인 새 API 규칙이 아니라, NUBO와 GOAPI가 실제로
호환성을 유지해야 하는 경계를 기록한다. 계약을 깨는 변경은 `/version`의 `apiContract`를 올리고 두
저장소를 함께 검증한다.

## 전송 경로

- 브라우저와 SSR은 원칙적으로 NUBO의 `/api/*`를 호출한다.
- Nitro는 같은 method와 path로 GOAPI에 전달하며, 보호된 경로에서는 access token 갱신을 중재한다.
- 브라우저에서 사용하는 GOAPI 경로에는 같은 method/path의 Nitro proxy를 둔다. NUBO 전용
  `/api/market/user`는 별도로 `/auth/load` 결과를 최소 identity로 좁혀 전달한다.
- `/health`, `/ready`, `/version`은 Nitro가 자체 응답과 GOAPI 상태를 조합한다.
- NUBO `/version`은 공식 release manifest의 NUBO·GOAPI version, commit, dirty 상태를 `build`에 공개하고
  실행 중인 버전·API contract가 manifest와 다르면 `status="degraded"`와 machine-readable `issues`를 반환한다.
- Nitro는 시작할 때 GOAPI `/version`을 2초 제한으로 한 번 확인한다. contract 불일치나 아직 준비되지 않은
  GOAPI는 비밀값 없는 구조화 경고로 남기되 Web 기동을 막지 않으며, 지속 상태는 `/ready`와 `/version`이 판단한다.
- OAuth request/callback 6개, Android Google OAuth·토큰 갱신, Android 푸시 디바이스 등록·해제, RSS,
  `/board/tag/recent`, `/home/nubo`는 GOAPI 직접 노출 또는 현재 UI 비사용 경로다.
- `GET /skin/settings`의 `mediumPhotos`가 `"1"`이면 모든 `t<8자리>.webp` 사진에 가로 1024px인 `m<8자리>.webp`가 있다. 새 사진은 올릴 때
  만들고 예전 사진은 GOAPI가 시작한 뒤 한 장씩 만든다. 다 만들기 전에는 이 값이 없으므로 `t`(512px)와 `f`(2048px)만 쓴다.
- `POST /board/hit` (`{id, postUid}`)는 조회 수만 올린다. 읽을 수 없는 글은 세지 않고, 글을 보여 줄 때 처리한 포인트를 다시 처리하지
  않는다. 웹은 화면이 뜬 뒤 이 경로를 쓴다. `GET /board/view`의 `needUpdateHit`은 앱처럼 조회와 기록을 한 번에 하는 곳을 위해 남긴다.
- `GET /board/view?comments=<개수>`는 글을 읽을 수 있을 때 첫 댓글들을 `result.comments`(`/comment/list`의 결과와 같은 모양)에 함께
  준다. 없으면 `/comment/list`를 따로 조회한다. Nitro가 화면을 그릴 때 쓴다.
- `GET /home/content-version?boot=<이름>&since=<번호>`는 Nitro만 쓰는 내부 경로다. envelope 없이
  `{boot, seq, reset?, changes?: [{seq, board?, post?}]}`를 준다. `board`와 `post`가 있으면 그 글과 그 게시판의 목록만,
  없으면 무엇이든 바뀌었을 수 있다는 뜻이다. `reset`이면 기록이 모자라므로 저장한 것을 모두 버린다. Nitro는 관련된 변경이
  없는 동안에만 저장한 비회원 화면과 메뉴·스킨 설정을 다시 쓰고, 이 경로가 없는 예전 GOAPI에서는 아무것도 저장하지 않는다.

## 공통 JSON 응답

일반 handler의 응답은 다음 네 필드를 항상 가진다. 최소 machine-readable 정의는
[`contracts/api-response-v1.schema.json`](contracts/api-response-v1.schema.json)이다.

```ts
type Resp<T> =
  | { success: true; error: ""; code: 0; result: T }
  | { success: false; error: string; code: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12; result: null }
```

- 성공: `success=true`, `error=""`, `code=0`, `result=T | null`
- 실패: `success=false`, `error`는 비어 있지 않은 메시지, `code=1..12`, `result=null`
- 파일 다운로드, RSS, OAuth redirect, health/readiness/version과 framework 404는 이 envelope의 예외다.
- `error`는 화면 표시용 영구 식별자가 아니다. 분기는 `code`와 HTTP status를 사용한다.

### 오류 code

| code | 이름 | 현재 의미 |
|---:|---|---|
| 0 | `SUCCESS` | 성공 |
| 1 | `NOT_ADMIN` | 로그인했지만 최고 관리자 아님 |
| 2 | `INVALID_TOKEN` | 외부/OAuth 토큰이 유효하지 않음 |
| 3 | `INVALID_PARAM` | 요청 형식 또는 필드 검증 실패 |
| 4 | `FAILED_OPERATION` | 작업 실패 또는 현재 분류되지 않은 오류 |
| 5 | `DUPLICATED_VALUE` | 중복 값 또는 상태 충돌 |
| 6 | `NO_PERMISSION` | 작업 권한 없음 |
| 7 | `EXCEED_SIZE` | 업로드 제한 초과 |
| 8 | `EXPIRED` | Nitro가 refresh 실패 후 확정한 세션 만료 |
| 9 | `MAIL_NOT_CONFIGURED` | 메일 제공자 미설정 |
| 10 | `RATE_LIMITED` | 메일 등 요청 속도 제한 |
| 11 | `SIGNUP_DISABLED` | 신규 가입 비활성화 |
| 12 | `INVALID_INVITE` | 초대가 없거나 유효하지 않음 |

## HTTP status 규칙

v1은 과거 클라이언트 호환성을 위해 application 오류를 대부분 HTTP 200 + `success=false`로 전달한다.
일부 handler만 status를 바꾸는 부분 전환은 같은 code의 처리 방식을 불안정하게 하므로 하지 않는다.

| 상황 | v1 status / code | 비고 |
|---|---|---|
| 요청 성공 | `200 / 0` | 다운로드 등 비 JSON 성공은 별도 |
| 로그인 없음·access token 무효·정지 계정 | GOAPI `401` | GOAPI middleware의 body는 envelope가 아님 |
| refresh까지 실패한 브라우저 세션 | Nitro `401 / 8` | Nitro가 표준 envelope로 정규화 |
| 최고 관리자 아님 | `200 / 1` | v2 후보는 403 |
| 일반 작업 권한 없음 | `200 / 6` | v2 후보는 403 |
| 요청/필드 검증 실패 | `200 / 3` | v2 후보는 400 또는 422 |
| 중복·상태 충돌 | `200 / 5` | v2 후보는 409 |
| 업로드 제한 초과 | `200 / 7` | v2 후보는 413 |
| 속도 제한 | `200 / 10` | v2 후보는 429 |
| 일회 다운로드 token 무효 | `403`, text | binary endpoint 예외 |
| readiness 의존성 실패 | `503`, status JSON | 운영 endpoint 예외 |
| 존재하지 않는 route | `404` | framework 응답 |

HTTP 의미를 전면 정리할 때는 contract version을 올리고, GOAPI middleware와 `utils.Err`, Nitro refresh,
프런트 오류 분기를 하나의 변경 단위로 마이그레이션한다.

## GOAPI endpoint 목록

`Public`은 로그인 없이 호출 가능, `JWT`는 활성 계정, `Admin`은 활성 UID 1을 요구한다. `Direct`는
Nitro `/api` proxy가 없거나 NUBO 자체 route가 대신하는 경로다. 중괄호는 같은 method의 path suffix다.

| 영역 | 권한 | method와 path |
|---|---|---|
| 상태 | Public · Direct | `GET /health`, `/ready`, `/version` |
| 공개 설정 | Public | `GET /skin/settings` |
| 관리자 게시판 | Admin | `GET /admin/board/{load,candidates}`; `POST /admin/board/{create,modify}`; `DELETE /admin/board/remove` |
| 관리자 대시보드 | Admin | `GET /admin/dashboard/{usage,item,statistic}` |
| 관리자 그룹 | Admin | `GET /admin/group/{load,candidates,boardids,list,groupids}`; `POST /admin/group/{create,update,admin}`; `DELETE /admin/group/remove` |
| 관리자 최신글 | Admin | `GET /admin/latest/{comments,posts}`; `DELETE /admin/latest/{comment,post}` |
| 관리자 메일 | Admin | `GET /admin/mail/{deliveries,campaigns,campaign/:uid}`; `POST /admin/mail/{preview,campaign,campaign/:uid/test,campaign/:uid/prepare,campaign/:uid/send}` |
| 관리자 신고 | Admin | `GET /admin/report/{reports,user}`; `PUT /admin/report/resolve`; `POST /admin/report/sanction`; `PATCH /admin/report/sanction/revoke` |
| 관리자 아이템 | Admin | `GET /admin/item/list`; `POST /admin/item/{save,merge,kind}`; `DELETE /admin/item/{remove,kind}` |
| 관리자 업적 | Admin | `GET /admin/badge/{definitions,user}`; `POST /admin/badge/{definition,grant}`; `PUT /admin/badge/definition` |
| 관리자 스킨·시스템 | Admin | `PUT /admin/skin/setting`; `GET /admin/system/mail` |
| 관리자 회원 | Admin | `GET /admin/user/{list,load,invites}`; `POST /admin/user/{create,modify,invite}`; `DELETE /admin/user/{remove,invite/:uid}` |
| 인증 공개 | Public | `POST /auth/{signin,signup,reset-password,refresh,checkemail,checkname,verify,logout}`; `GET /auth/signup/status` |
| 인증 계정 | JWT | `GET /auth/load`; `PATCH /auth/update`; `DELETE /auth/account` |
| 사용자 공개 | Public | `GET /auth/user/info`; `POST /auth/user/change-password` |
| 사용자 보호 | JWT | `GET /auth/user/{report,permission,restriction,memos}`; `POST /auth/user/{report,report/content,manage}`; `PUT /auth/user/{block,memo}`; `DELETE /auth/user/block` |
| 로그인한 기기 | JWT | `GET /auth/user/sessions`; `DELETE /auth/user/session?id=` |
| 스크랩 | JWT | `GET /board/scrap?folder=&page=`; `PUT /board/scrap`; `POST /board/scrap/folder`; `DELETE /board/scrap/folder?uid=` |
| 투표 | JWT | `PUT /board/poll/vote` |
| 글 여러 개 관리와 휴지통 | JWT, 게시판 관리자 | `POST /board/manage`; `GET /board/trash?boardUid=&page=` |
| 게시판 추가 입력 항목 | 관리자 | `GET /admin/board/fields?boardUid=`; `PUT /admin/board/fields` |
| 받을 알림 | JWT | `GET·PUT /home/noti/setting` |
| 사용자 업적 | JWT | `GET /auth/user/achievements`; `PATCH /auth/user/achievements` |
| OAuth·네이티브 인증 | Public · Direct | `GET /auth/{google,naver,kakao}/{request,callback}`; `POST /auth/android/{google,refresh}` |
| 네이티브 푸시 | JWT · Direct | `POST /push/device`; `DELETE /push/device` (Android `token` 필드에는 FCM 설치 ID(FID) 전달) |
| 게시판 공개 | Public | `GET /board/{list,view,user/latest,transfer,original,original/transfer}` |
| 게시판 보호 | JWT | `GET /board/{download,move/list,my/studio}`; `PATCH /board/{like,reaction}`; `POST /board/move/apply`; `DELETE /board/remove/post` |
| 최근 태그 | Public · Direct | `GET /board/tag/recent` |
| RSS | Public · Direct | `GET /rss/:id` |
| 쪽지 | JWT | `GET /chat/{list,history}`; `POST /chat/save`; `PATCH /chat/read` |
| 댓글 공개 | Public | `GET /comment/list` |
| 옮겨 온 글 | Public | `GET /home/imported-post?board=&id=&slug=` |
| 댓글 보호 | JWT | `PATCH /comment/{like,reaction,modify}`; `DELETE /comment/remove`; `POST /comment/{reply,write}` |
| 에디터 공개 | Public | `GET /editor/config` |
| 에디터 보호 | JWT | `GET /editor/{load/thumbnail,load/images,load/post,suggestion/title,suggestion/tag,photos,photo/usage}`; `PATCH /editor/{modify,deal/status,photo}`; `DELETE /editor/{remove/attached,remove/image}`; `POST /editor/{upload/images,write,link/preview}` |
| 홈 공개 | Public | `GET /home/{visit,latest,latest/:id,sidebar/links,sitemap}` |
| 홈 버전 | Public · Direct | `GET /home/nubo` |
| 알림 | JWT | `GET /home/noti/load`; `PATCH /home/noti/checked`, `/home/noti/checked/:notiUid` |
| 거래 공개 | Public | `GET /trade/{list,view,reputation}` |
| 거래 보호 | JWT | `GET /trade/{load,mine,partners}`; `PATCH /trade/{modify,status,watch,contract}`; `POST /trade/{write,contract,review}` |
| 아이템 공개 | Public | `GET /item/{kinds,list,view,posts,reviews,reviews/brief}` |
| 아이템 보호 | JWT | `POST /item/request`; `GET·PUT·DELETE /item/review` |

## 내 사진 (v2.11.0)

- `GET /editor/photos?before=&limit=&keyword=`는 로그인한 사람이 본문에 넣으려고 올린 사진을 게시판과 관계없이 최근 것부터 준다. `limit`은 기본 24, 최대 60이다.
  응답은 `{ photos, total, more }`이고 다음 쪽은 마지막 사진의 `uid`를 `before`로 보낸다. `total`은 찾는 말과 관계없는 전체 수다. 익명 게시판에 올린 사진은 주지 않는다.
- `PATCH /editor/photo`는 JSON `{ uid, name, alt }`로 이름과 대체 텍스트를 적는다. 둘 다 200자까지이고 올린 사람만 본다. 저장한 값은 `<` `&` 같은 글자를 바꿔 준다.
- `GET /editor/photo/usage?uid=`는 그 사진을 쓴 내 글 `posts`(최대 20개)와 쓰다 만 글의 수 `drafts`를 준다. 지우기 전에 보여 준다.
- 본문은 `figure`·`figcaption`, `details`·`summary`, `div[data-photo-row]`(1~3), `div[data-callout]`(note·tip·warn), `div[data-item-card]`와 `img`의 `width`·`height`를 담을 수 있다.
  모르는 화면은 안의 글과 그림만 보여 주면 된다.

## 글의 요약과 표지, 예약 발행 (v2.11.0)

- `/editor/{write,modify}`는 `summary`(200자까지, 글자만)와 `cover`(이 사이트의 `/upload/…` 사진 주소)를 받는다. 둘 다 보내지 않으면 저장한 값을 그대로 두고, 빈 값을 보내면 지운다.
- 목록과 글 보기의 글에는 `summary`가 있다. 적지 않았으면 빈 값이다. `cover`는 글쓴이가 고른 표지이며, 고르지 않았으면 지금까지처럼 첫 첨부 사진이다. 익명 글에는 둘 다 없다. 비밀글과 본문을 볼 권한이 없는 글의 `summary`는 빈 값이다.
- 블로그 게시판의 `/board/view`는 `similar: [{uid, title, cover, submitted}]`를 준다. 같은 블로그에서 태그가 겹치는 글이고 많아야 3개다. `writerPosts`에는 지금 보는 글이 나오지 않는다.
- `PUT /editor/draft/publish` `{uid, publishAt}`는 임시 저장한 글을 그 시각(ms, 1년 안)에 올린다. `publishAt`이 `0`이면 예약을 취소한다. 1분마다 확인하며 올린 뒤에는 저장본을 지운다.
  예약한 글을 다시 저장하면 고친 내용으로 올라간다. 익명·거래·쇼핑 게시판은 `posts on this board cannot be scheduled`, 시각이 잘못되면 `invalid publishing time`이다.
- `/editor/drafts`와 `/editor/draft`의 저장본에는 `publishAt`과 `publishError`(올리지 못한 까닭)가 있다. 저장본을 고쳐 저장해도 예약은 남으며 `PUT /editor/draft`의 답에도 `publishAt`이 온다. 올릴 때 로그인이 막힌 회원이거나 그사이 생긴 필수 항목이 비었으면 올리지 않는다. 알림 종류 `20`은 예약한 글이 올라간 것, `21`은 올리지 못한 것이다. `21`은 `postUid`가 `0`이다.

## 글의 분류와 오류 문구 (v2.5.1)

- 글쓰기와 수정(`/editor/{write,modify}`, 거래 글 포함)의 `categoryUid`가 그 게시판의 분류가 아니면 오류 대신 다른 분류로 저장한다. 새 글은 첫 분류,
  수정은 지금 분류를 쓴다. 고르지 않았으면 `0`을 보낸다. 게시판에 분류가 없으면 `this board has no category`다.
- `/editor/config`의 `categories`와 게시판 설정의 `category`는 관리자가 정한 순서다(v2.6.0, 그전에는 번호 순서). 화면은 첫 분류를 미리 고른다.
- `error`에는 DB·파일·네트워크 오류의 원문이 오지 않는다. 대신 `the request could not be completed`, `the requested information was not found`,
  `the same value already exists`, `a value is too long`, `a value in the request is not valid` 가운데 하나가 온다. 원문은 GOAPI 기록에 남는다.

## 분류 관리 (v2.6.0)

- `GET /admin/board/load`는 `categories: [{uid, name, posts}]`를 함께 준다. `posts`는 지우지 않은 글의 수다.
- `POST /admin/board/modify`는 `categoryEdit: {items: [{uid, name}], removed: [{uid, to}]}`를 받는다. `items`가 저장할 분류 전체이고 순서가 화면의 순서다.
  `uid`가 `0`이면 새 분류다. 이름을 바꾼 분류는 번호가 그대로라 글이 따라온다. `removed`의 글은 `items`의 `to`번째(0부터) 분류로 옮긴 뒤 지운다. 휴지통에 든 글도 옮긴다.
- 지금 있는 분류는 `items`나 `removed`에 빠짐없이 있어야 한다. 아니면 `the categories were changed by someone else`이고 아무것도 바뀌지 않는다.
  다른 이유는 `invalid category name`(1~30자), `duplicated category name`(대소문자를 가리지 않음), `a board needs at least one category`다.
- `POST /admin/board/create`의 `categories`는 이름 배열이다. 쉼표로 이은 글자도 받는다. `modify`에 `categoryEdit` 없이 `categories`만 보내면 이름이 같은 분류를 남기고
  빠진 분류의 글은 첫 분류로 옮긴다. 둘 다 보내지 않으면 분류를 그대로 둔다.
- 다른 게시판으로 옮긴 글은 같은 이름의 분류가 있으면 그 분류로, 없으면 첫 분류로 간다.

## 목록 고르기와 앞뒤 글 (v2.7.0)

- `GET /board/list`는 `category=<분류 번호>`와 `sort=views|likes|comments`를 받는다. 둘 가운데 하나라도 있으면 `notices`는 비어 있다. `sort`는 검색(`option`과 `keyword`)과 함께 쓰면
  무시하고 최신순으로 준다. 거래 게시판의 `sort`는 예전처럼 가격순에 쓴다. 순위는 1분마다 새로 세고, 1만 위 뒤로는 최신순이다.
- 목록의 글에는 `hasImage`(첨부나 본문의 사진)와 `hasFile`(사진이 아닌 첨부)이 있을 때만 `true`로 온다. 읽을 수 없는 비밀글에는 오지 않는다.
- 쪽마다 공지 수만큼 글이 적게 온다. 쪽 수는 `ceil(totalPostCount / (rowCount - 공지 수))`다. 공지가 `rowCount` 이상이면 `rowCount`로 나눈다.
- 검색 `option`에 `14`(제목+본문)와 `15`(댓글 내용)를 더했다. `15`는 지운 댓글을 찾지 않고, 비밀 댓글은 게시판 관리자에게만 찾아 준다. 본문을 읽을 수 없는 회원은 두 검색의 결과를 받지 못한다.
- `GET /board/view?nearby=<개수>`는 이 글을 가운데 둔 앞뒤 글을 `nearby`로 함께 준다(최대 21개, 최신순, 이 글 포함). 본문은 비어 있다. 목록을 볼 수 없는 회원에게는 오지 않는다.
- 알림 항목과 푸시 자료의 `commentUid`는 댓글에 관한 알림이 가리키는 댓글이다. 아니면 `0`이다.
- 글을 다른 게시판으로 옮겨도 `modified`는 바뀌지 않는다.

## 모아 보기, 임시 저장, 글 양식 (v2.8.0)

- `GET /home/feed?kind=posts|comments&userUid=&before=`은 여러 게시판의 글이나 댓글을 최신순으로 20개씩 준다. `userUid=0`이면 모두의 것이고, 이어서 받으려면 `before`에 마지막 항목의 `uid`를 보낸다.
  결과는 `{items:[{uid, postUid, board{id,type,name}, title, content, cover, writer{uid,name,profile}, secret, submitted, comment, like}], hasNext}`다.
  볼 수 없는 게시판과 서로 차단한 회원의 것은 빠지고, 비밀글과 비밀 댓글은 쓴 사람에게만 온다.
- 임시 저장은 로그인한 회원만 쓴다. `GET /editor/drafts`(목록, `data` 없음), `GET /editor/draft?uid=`, `PUT /editor/draft` `{uid, boardUid, title, data}`, `DELETE /editor/draft?uid=`.
  `uid=0`은 새로 만든다. `data`는 1MB까지의 JSON 객체를 담은 문자열이고 서버는 내용을 보지 않는다. 회원마다 20개까지다.
  오류는 `draft not found`(이미 지움), `too many drafts`, `invalid draft`다. `draft not found`를 받으면 스스로 다시 만들지 말고 회원이 저장을 누를 때 `uid=0`으로 저장한다.
- `GET /editor/config`의 `template`은 새 글에 미리 채울 HTML이다. 관리자는 `GET`·`PUT /admin/board/template`(`boardUid`, `content`)으로 읽고 바꾼다. 빈 내용은 양식을 지운다.
- `GET /board/reactors?boardUid=&postUid=`는 `{items:[{uid, name, profile, reaction, timestamp}], total}`을 최근 100명까지 준다. 글쓴이와 게시판 관리자만 읽을 수 있다.
- `POST /board/manage`의 `action=copy`는 `targetBoardUid`에 새 글을 만든다. 글, 태그, 연결한 아이템, 첨부 파일을 복사하고 댓글, 반응, 투표, 추가 입력 항목은 복사하지 않는다. 공지는 보통 글이 된다. 거래와 구매 게시판에서는 쓸 수 없다.
- 첨부 파일의 `downloads`는 내려받은 횟수다. 글쓴이가 받은 것은 세지 않는다.

## 비밀 댓글과 댓글 닫기

- `POST /comment/{write,reply}`와 `PATCH /comment/modify`는 선택 항목 `isSecret`(boolean)을 받는다. 보내지 않으면 새 댓글은 공개, 비밀 댓글에
  단 답글은 비밀, 수정은 지금 상태 그대로다. 비밀 댓글(`status=2`)은 쓴 사람, 글쓴이, 게시판 관리자, 답글이면 원래 댓글을 쓴 사람만 읽는다.
  읽을 수 없는 사람에게는 `hidden=true`와 대신 쓰는 문장을 준다.
- `POST /editor/write`, `PATCH /editor/modify`와 거래 글 쓰기는 선택 항목 `commentsClosed`(`1`·`0`)를 받는다. 보내지 않은 수정은 그대로 둔다.
  닫힌 글은 글 보기의 `post.commentsClosed=true`로 알 수 있고, 댓글을 쓰면 `comments are closed` 오류를 준다.

## 기기마다 따로 이어지는 로그인

- 로그인은 기기마다 하나씩, 회원당 10개까지 이어진다. 넘으면 가장 오래 쓰지 않은 기기부터 로그아웃된다.
- 토큰에는 로그인 이름 `sid`가 들어 있고 갱신해도 바뀌지 않는다. `POST /auth/logout`은 그 기기만 로그아웃하고, `sid`가 없는 예전 토큰이면
  예전처럼 모든 기기를 로그아웃한다. 비밀번호를 바꾸거나 되찾으면 모든 기기가 로그아웃된다.
- `GET /auth/user/sessions`는 `[{id, device, created, used, current}]`를 준다. `id`가 빈 항목은 이 기능 전에 로그인한 기기이며 다음 갱신 때 채워진다.

## 스크랩

- `PUT /board/scrap` `{postUid, on, folderUid?}`은 읽을 수 있는 글을 모아 둔다. `folderUid=0`은 묶지 않은 것이고, 이미 모은 글이면 묶음만 옮긴다.
- `GET /board/scrap`은 `{folders:[{uid,name,count}], total, items:[{postUid, boardId, boardName, title, writer, cover, folderUid, created, submitted}], hasNext}`를
  20개씩 준다. `folder`를 보내지 않으면 모두, 0이면 묶지 않은 것이다. 지워졌거나 이제 볼 수 없는 글은 빠지지만 `total`에는 남는다.
- `POST /board/scrap/folder` `{uid, name}`은 묶음을 만들거나(`uid=0`) 이름을 바꾸고 전체 묶음을 돌려준다. 묶음을 지워도 스크랩은 남는다.
- 글 보기의 `scrapped`는 로그인한 회원이 이 글을 모아 두었을 때만 `true`로 온다.

## 투표

- 글쓰기와 수정은 선택 항목 `poll`에 JSON `{question, choices:[…], max, ends, remove?}`을 받는다. 보기는 2~20개, `ends`는 밀리초이고 0이면 끝나지 않는다.
  보내지 않으면 그대로 두고 `remove=true`면 뗀다. 표가 들어온 뒤에는 `ends`만 바꿀 수 있고 다른 것을 바꾸면 `a poll with votes cannot be changed` 오류다.
- 글 보기의 `poll`은 `{question, max, ends, closed, choices:[{uid,label,votes}], voters, mine:[uid]}`다. 투표가 없으면 이 항목도 없다.
- `PUT /board/poll/vote` `{postUid, choices:[uid]}`는 고른 것을 통째로 바꾸고 새 `poll`을 돌려준다. 빈 목록은 참여 취소다.

## 게시판 추가 입력 항목

- 관리자가 게시판마다 20개까지 정한다. `kind`는 `text·textarea·number·url·email·date·select·checkbox`이고, 뒤의 둘은 `options`가 있어야 한다.
  `PUT /admin/board/fields` `{boardUid, fields}`는 목록을 통째로 바꾸며, 빠진 항목은 글에 적어 둔 값과 함께 지운다.
- `/editor/config`의 `fields`로 항목을 알리고, 글쓰기와 수정은 선택 항목 `fields`에 JSON `{"항목 uid": "값"}`을 받는다. 여러 개를 고른 값은 줄바꿈으로 나눈다.
  `fields`를 보내지 않는 앱은 꼭 적을 항목이 있어도 글을 쓸 수 있고, 수정해도 적어 둔 값이 남는다.
- 글 보기의 `fields`는 `[{uid, name, kind, value}]`이며 적은 것만 온다.

## 글 관리와 휴지통

- `POST /board/manage` `{boardUid, postUids, action, targetBoardUid?, reason?}`은 글을 100개까지 처리한다. `action`은 `move·trash·restore·purge`이고
  결과는 `{done:[uid], failed}`다. `GET /board/trash`는 `{items:[{postUid,title,writer,remover,reason,removed,expires}], total, hasNext}`를 준다.
- 관리자가 남의 글을 지우면 `DELETE /board/remove/post`와 관리 화면에서도 휴지통으로 간다. 30일이 지나면 첨부와 함께 아주 지운다.
  글쓴이가 지운 자기 글은 예전처럼 바로 지운다. 지운 글은 수정할 수 없다.

## 받을 알림

- `GET·PUT /home/noti/setting`은 `{muted:[알림 종류]}`다. 꺼 둔 종류는 알림 목록에도 앱 알림에도 가지 않는다. 신고 처리 결과처럼 운영에 필요한 알림은 끌 수 없다.

## 내 작품 스튜디오

`GET /board/my/studio`는 JWT 활성 사용자가 요청한 게시판에 직접 작성한 작품과 누적 성과를 한 번에
조회하는 additive v1 endpoint다. NUBO에서는 같은 query로 `/api/board/my/studio`를 호출한다. 사용자 UID는
JWT에서만 결정하며 query나 body의 UID는 받지 않는다.

- query: 필수 `id`; 기본값 `page=1`, `limit=20`, `sort=recent`
- 범위: `page >= 1`, `1 <= limit <= 50`; `sort`는 `recent | views | likes | comments`
- 대상: 요청한 게시판과 JWT UID가 모두 일치하는 `CONTENT_NORMAL`·`CONTENT_SECRET` 게시물. 삭제글과
  공지는 제외하며 본인 비밀글은 포함한다.
- summary: 대상 게시물 수, preview thumbnail이 연결된 첨부 이미지 수, `post.hit` 합계,
  `post_like.liked=1` 행 수, 삭제되지 않은 댓글 수를 각각 `postCount`, `photoCount`, `viewCount`,
  `likeCount`, `commentCount`로 반환한다.
- posts: `page`, `limit`, `totalCount`, `hasNext`, `items`를 반환한다. 각 item은 `uid`, `title`, 공개 preview
  thumbnail인 `cover`, epoch-milliseconds `submitted`·`modified`, `status`, `imageCount`, `hit`, `like`,
  `comment`만 포함한다. 원본과 서버 내부 경로, 사용자 개인정보와 token은 포함하지 않는다.
- 정렬: recent는 `submitted DESC`, views는 `hit DESC`, likes와 comments는 각 집계값 `DESC`이며 모두
  `post.uid DESC`를 최종 tie-breaker로 사용한다.
- 빈 계정: 모든 summary 값과 `totalCount`는 0, `hasNext=false`, `items=[]`다.
- 실패: JWT 없음·무효·정지 계정은 middleware의 HTTP 401, 잘못된 query는 `200 / code=3`, 조회 실패는
  기존 envelope의 `200 / code=4`를 사용한다.

기간별 추이, 고유 방문자, 증감률, engagement rate, follow, bookmark는 이 endpoint의 v1 계약에 포함하지
않는다. 공개 사용자 작품 목록이 필요해질 때는 UID 노출·비밀글 제외 정책을 별도 명세하되 GOAPI의 내부
사용자·게시판 범위 repository query를 재사용한다.

## 1:1 메시지 읽음 상태

`GET /chat/history?targetUserUid=...&limit=...`의 각 메시지는 기존 `uid`, `userUid`, `message`,
`timestamp`에 `readAt`을 additive field로 반환한다. 값은 읽지 않았으면 `0`, 읽었으면 epoch milliseconds다.
기존 TypeScript 클라이언트와 알 수 없는 JSON key를 무시하는 네이티브 클라이언트는 이 필드를 사용하기
전에도 같은 응답을 계속 읽을 수 있다.

- `PATCH /chat/read` body는 `{ targetUserUid: number, throughUid: number }`다. `throughUid`는 수신자가
  현재 대화 화면에 실제로 표시한 마지막 수신 메시지 UID여야 한다.
- 서버는 JWT UID를 수신자로, `targetUserUid`를 발신자로 고정하고 `uid <= throughUid`인 미확인 메시지만
  갱신한다. 따라서 다른 대화나 요청자가 보낸 메시지는 읽음 처리할 수 없다.
- result는 `throughUid`, 처리 시각 `readAt`, 실제 갱신 행 수 `updatedCount`를 반환한다. 같은 요청을 다시
  보내면 성공하되 이미 읽은 행은 갱신하지 않는다.
- 메시지는 trim 후 1~2,000 Unicode 문자를 허용하며 DB 컬럼도 2,000자로 맞춘다.
- 활성 대화의 새 메시지와 상대방 읽음 상태는 클라이언트가 포그라운드에서 가볍게 polling한다. WebSocket,
  사진 첨부와 수신 메시지 일일 이메일은 v1 범위에 포함하지 않는다.
- 이 계약을 기존 설치에 적용하려면 DB 백업 뒤 새 runtime으로
  `NUBO_ENV_FILE="$PWD/.env" ./bin/goapi install`을 한 번 실행한다. 이후 일반 실행에는 `install`을 붙이지
  않는다.

## 영구 업적 배지

업적은 한 번 수여되면 유지되는 additive v1 계약이다. 만료·구독·활성 상태는 이 계약에 포함하지 않고,
관리자 여부는 기존 `admin`·권한 필드로 계속 판정한다.

```ts
type UserBadge = {
  key: string
  name: string
  description: string
  iconKey: string
  earnedAt: number // epoch milliseconds
}
```

- `GET /auth/user/info`의 `badges`에는 그 사용자의 활성 업적 전체가 들어간다. 게시물 목록·상세와 댓글
  작성자의 `writer.badges`에는 서버가 `show_inline`으로 선별한 업적만 들어간다. 클라이언트는 특정 key나
  달성 규칙을 다시 판정하지 않고 서버 결과를 표시한다.
- `GET /auth/user/achievements`는 JWT 사용자의 아직 확인하지 않은 활성 업적을 오래된 순으로 최대 10개
  반환한다. `PATCH /auth/user/achievements`는 body `{ keys: string[] }`의 소유 업적을 확인 처리하며 한 번에
  1~10개 key를 받는다. 이미 확인했거나 소유하지 않은 key는 새 상태를 만들지 않는다.
- 내장 자동 업적은 `first-post`, `first-comment`, `sensta-app`이다. 첫 글·첫 댓글은 최초 schema 설치 때
  기존 이력을 한 번만 소급한다. `sensta-app`은 JWT 사용자가 Sensta Android 또는 iOS 출처 헤더와 함께
  사진이 첨부된 게시글 저장을 성공했을 때 같은 업적으로 수여한다.
- Android는 `X-Nubo-Client: sensta-android`, iOS는 `X-Nubo-Client: sensta-ios`를 보내며 두 플랫폼 모두
  `X-Nubo-App-Version`을 함께 보낼 수 있다. 플랫폼 값은 앱 출처를 기록하는 공개 표식이며 인증 정보가
  아니다. 서버는 사용자 신원을 반드시 JWT에서 얻는다.
- 관리자는 `GET /admin/badge/definitions`로 정의를, `GET /admin/badge/user?userUid=...`로 보유 업적을
  조회한다. `POST /admin/badge/definition`은 허용된 아이콘 key로 수동 업적을 만들고,
  `PUT /admin/badge/definition`은 수동 정의만 수정한다. `POST /admin/badge/grant`의 body는
  `{ userUid, badgeKey }`이며 result는 새로 수여했으면 `true`, 이미 보유했으면 `false`다.
- 내장 자동 업적 정의는 관리자 UI에서 수정할 수 없고 현재 v1에는 수여 취소 endpoint가 없다. 기존
  획득·소급분은 migration에서 확인 완료로 표시해 기능 배포 직후 과거 축하 알림이 몰리지 않게 한다.

## 게시글·댓글 다중 리액션

게시글과 댓글에는 스무 종류의 리액션을 남길 수 있다: 좋아요(like), 최고(best), 아차(facepalm),
글쎄요(hmm), 웃겨요(laugh), 축하해요(celebrate), 멋져요(fire), 응원해요(support), 슬퍼요(sad),
주목해요(eyes), 공감해요(thumbsup), 반했어요(love), 잘했어요(clap), 놀라워요(wow), 고마워요(thanks),
완벽해요(perfect), 기대돼요(rocket), 유익해요(idea), 잘 찍었어요(camera), 수고했어요(coffee).
이전 종류의 계약은 그대로이며, 뒤의 열 종류는 2026-12-23 GOAPI부터 지원한다. DB 이행은 필요 없다.
사용자 한 명은 대상 하나에 활성 리액션을 최대 하나 남긴다. 같은 종류를 다시 누르면 무변경, 다른 종류를
누르면 교체, 명시적 `null`을 보내면 취소한다. DB 원본은 `post_like`·`comment_like`의 `reaction_type`
(0 없음, 1 like, 2 best, 3 facepalm, 4 hmm, 5 laugh, 6 celebrate, 7 fire, 8 support, 9 sad, 10 eyes,
11 thumbsup, 12 love, 13 clap, 14 wow, 15 thanks, 16 perfect, 17 rocket, 18 idea, 19 camera, 20 coffee)이고
`liked`는 좋아요 전용 투영값으로 동기화된다.

- 공개 읽기(게시글 목록·공지·상세·홈 최신/검색, 댓글 목록, `GET /board/my/studio` 작품 행)의 대상 객체는
  종류별 집계와 현재 사용자의 선택을 함께 반환한다. 모든 종류 값은 0이어도 항상 존재하고, 비로그인의
  `myReaction`은 `null`이다. 기존 `like`는 `reactions.like`, `liked`는 `myReaction === "like"`와 같다.

  ```json
  { "like": 3, "liked": false, "reactions": { "like": 3, "best": 2, "facepalm": 0, "hmm": 1, "laugh": 0, "celebrate": 0, "fire": 0, "support": 0, "sad": 0, "eyes": 0, "thumbsup": 0, "love": 0, "clap": 0, "wow": 0, "thanks": 0, "perfect": 0, "rocket": 0, "idea": 0, "camera": 0, "coffee": 0 }, "myReaction": "best" }
  ```

- 새 JWT 쓰기: `PATCH /board/reaction` 본문 `{ "boardUid": 1, "postUid": 2, "reaction": "best" }`,
  `PATCH /comment/reaction` 본문 `{ "boardUid": 1, "commentUid": 3, "reaction": null }`.
  `reaction`은 위 문자열이나 명시적 `null`만 허용하고, 누락된 uid·0/비정상 uid·미지의 종류·빈 문자열은
  거부한다. `userUid`는 본문을 믿지 않고 JWT에서만 얻는다. 성공 `result`는 해당 대상의 최신
  `{ "reactions": {...}, "myReaction": "best" }`이다. 같은 상태 재설정은 성공하지만 DB 상태·timestamp·
  알림은 바뀌지 않는다.
- 기존 `PATCH /board/like`, `PATCH /comment/like`의 요청 `{liked:boolean}` 형식은 유지된다. `liked:true`는
  `reaction=like` 설정, `liked:false`는 현재 종류가 like일 때만 취소하고 다른 종류는 건드리지 않는다.
  iOS/Android의 기존 좋아요 요청·읽기 필드는 그대로 동작한다.
- 쓰기 권한: 게시판 소속 확인 외에 삭제된 글·댓글, 작성자 차단 관계, 열람 권한이 없는 비밀글(부모 게시글
  포함)은 거부한다. 실패한 SQL을 성공으로 반환하지 않는다.
- 좋아요 알림/푸시는 실제 like로 상태가 바뀐 경우(새 행 또는 기존 종류 변경)에만 기존 유형과 문구로
  보낸다. 반복 요청과 취소는 알림을 만들지 않는다.
- 스키마 이행: `goapi install`은 기존 두 좋아요 테이블에 PK(uid)·`reaction_type`·고유 키를 추가하고
  중복 행(최신 timestamp, 동률은 큰 uid 한 행)을 정리한 뒤 `liked = (reaction_type = 1)` 불변식을
  백필한다. 재실행 가능하다. 스튜디오의 누적 `likeCount`와 `likes` 정렬은 좋아요 전용 통계를 유지한다.

## 다층 댓글·답글

댓글과 답글은 이제 임의 깊이로 이어질 수 있다(GOAPI `e7aa0b0`부터). DB는 `comment.parent_uid`(직계 부모,
루트=0)·`depth`(루트=0)를 원본으로 삼고, `reply_uid`는 기존 계약 그대로 스레드 루트 uid를 유지한다.

- `GET /comment/list`의 각 댓글 객체에 `parentUid`, `depth`가 추가되었다(확장 필드라 구 앱은 무시한다).
  목록 순서(`ORDER BY reply_uid, uid`)는 유지되며 부모 uid < 자식 uid가 항상 성립해 트리 복원에 충분하다.
- `POST /comment/reply`의 본문은 변함없다. `replyTargetUid`에 대상 댓글 uid를 보내면 서버가 대상의
  스레드 루트와 깊이를 계산해 저장한다. 루트에만 답글을 다는 구 앱의 결과는 기존 2단계와 동일하고,
  깊은 답글도 구 앗에서는 `replyUid`(스레드 루트) 기존 평면 표시로 폴백한다.
- 댓글 삭제의 soft/hard 판정은 직계 자식(`parent_uid`) 기준으로 바뀌었다. 삭제된 중간 댓글의 자손은 그대로 유지된다.
- 스키마 이행: `goapi install`이 `comment`에 `parent_uid`·`depth`·`idx_comment_parent`를 추가하고
  2단계 시절 데이터를 백필한다(답글 `parent_uid = reply_uid`, `depth = 1`). 재실행 가능하다.

## 알림과 푸시

| type | 받는 사람과 상황 |
|---:|---|
| 0 | 글 작성자: 좋아요 |
| 1 | 댓글 작성자: 좋아요 또는 '도움됐어요' |
| 2 | 글 작성자: 새 댓글·답글 |
| 3 | 답글이 달린 댓글의 작성자(GOAPI `448f201`부터), `@닉네임`으로 불린 사람 |
| 4 | 메시지 받은 사람 |
| 5 | 매물을 찜한 회원: 가격 인하 |
| 6 | 매물을 찜한 회원: 거래 상태 변경 |
| 7 | 구매자로 지정된 회원: 거래 확인 요청 |
| 8 | 판매자: 구매자가 거래를 확인함 |
| 9 | 거래 상대: 후기를 받음 |
| 10 | 구매 글 작성자: 회원이 품절·종료를 제보함 |
| 11 | 구매 글 작성자: 제보가 모여 종료로 바뀜 |
| 12 | 구매 글 작성자: 추천을 받아 포인트를 받음 |
| 13 | 관심 키워드를 등록한 회원: 키워드가 들어간 새 글 |
| 14 | 레벨이 오른 회원 |
| 15 | 다시 알림을 걸어 둔 회원: 정한 시각이 됨 |
| 16 | 글 작성자: 내 글이 첫 화면에 다시 소개됨 |
| 17 | 이모티콘을 올린 회원: 검토가 끝남 (연결된 글 없음) |

- type 5~17은 2026-12-25에 추가했다. type 11, 12, 14~17은 내 활동의 결과라 보낸 사람이 본인이며, 14와 17은 `postUid`가 0이다. 모르는 type을 받은 앱은 일반 알림으로 표시해야 한다.
- 자기 행동과 `(deleted)` 댓글에 단 답글은 알리지 않는다. 글 작성자가 답글을 받은 사람이면 type 3만 보낸다.
- `GET /auth/load?notifications=<개수>`는 내 정보에 최근 알림(`/home/noti/load`의 결과와 같은 모양)을 `notifications`로 함께 준다.
- `GET /home/noti/load` 항목의 `id`와 `boardType`으로 글이 있는 게시판을 구분한다.
- 푸시 데이터는 모두 문자열이며 `type`, `postUid`, `fromUserUid`, `boardId`다. `boardId`는 GOAPI `448f201`부터
  들어가고 메시지에서는 빈 문자열이다. 이전 서버도 있으므로 앱은 값이 없을 때를 처리한다.

## 첨부 사진 순서

글쓰기 요청의 첨부 순서가 상세 `images`의 순서이며 첫 사진이 표지다. GOAPI `448f201` 전에는 동시에 저장해
순서가 섞일 수 있었다. 그때 올린 글의 순서는 바뀌지 않는다.

## 요청·응답 타입의 현재 source of truth

- GOAPI request/result 구조: `goapi/pkg/models`와 각 handler의 query/form binding
- 프런트가 실제 소비하는 result 구조: `app/types`와 `app/composables`
- 공통 envelope와 code: GOAPI `pkg/models`, NUBO `app/types/common.ts`, 이 문서의 JSON Schema
- cookie 이름: `nubo-auth-token`, `nubo-refresh-token`
- contract version: GOAPI와 NUBO `/version`의 `apiContract="1"`
- build identity: NUBO `/version`의 `build.components.{nubo,goapi}`; source 실행처럼 manifest를 찾을 수 없으면
  `build=null`, `issues`에 `release_manifest_unavailable`을 포함한다.

Go 모델에는 query, JSON, multipart form이 혼재하고 기존 TypeScript 타입도 화면별 view model을 포함한다.
따라서 현재 전 모델 자동 생성은 오히려 잘못된 결합을 만들 가능성이 높다. 먼저 프런트가 실제 소비하는
endpoint의 request/result를 목록화한 뒤, 안정된 JSON 모델부터 OpenAPI 또는 생성 타입 대상으로 옮긴다.

현재 `app/composables`와 관리자 초대 화면이 명시한 `Resp<T>` 소비 지점을 GO result 구조와 대조했다.
JSON result의 필드명은 일치하며, request는 handler가 실제 읽는 JSON·query·multipart 필드를 기준으로
확인했다. 이 과정에서 성공/실패 응답의 `result` nullability를 TypeScript discriminated union으로 고치고,
게시판 생성 request에 빠진 `levelWrite`를 추가했다. 화면 상태에만 남아 있던 과거 dashboard latest 타입도
실제 분리 endpoint 구조에 맞춰 제거했다.

## 이번 대조에서 정리한 불일치

- `/admin/group/admin`: 실제 프런트 호출과 GOAPI route 사이에 빠져 있던 Nitro proxy 추가
- `/board/move/apply`: Nitro `PUT`을 GOAPI와 같은 `POST`로 정정
- `/admin/dashboard/latest`: GOAPI route와 프런트 호출부가 없는 잔존 Nitro proxy 제거

### 공개 사진가 누적 통계

- `GET /board/user/summary?id=<board id>&targetUserUid=<positive uid>`는 인증 없이 공개 집계를 반환한다.
- `result`는 `postCount`, `photoCount`, `viewCount`, `likeCount`, `commentCount` 숫자 필드다.
- 지정 게시판의 list/view 권한이 익명에게 열려 있어야 하며, 존재하지 않거나 차단된 사용자는 거부한다.
- 지정 사용자·게시판의 `CONTENT_NORMAL` 작품만 집계한다. 사진 수는 썸네일이 생성된 첨부 사진,
  좋아요는 현재 `liked=1`인 반응이다. 비공개·삭제·기타 상태 작품은 포함하지 않는다.
- 기존 `GET /board/my/studio`는 JWT 본인 기준과 비공개 작품 포함 집계를 그대로 유지한다.
- 추가 endpoint이며 기존 웹·Android 요청/응답과 DB 스키마 변경은 없다. iOS는 서버 미배포·오류 시
  숫자를 0으로 대체하지 않고 통계 미조회 상태를 표시한다.

## 운영·개인정보 상태 및 관리자 감사 (2026-11-10 추가)

기존 v1 요청·응답 형식은 유지하며 다음 엔드포인트를 추가한다. 상태·로그 API는 일반 게시물
`Resp` 포장 없이 직접 JSON을 반환한다.

- 공개 `GET /goapi/privacy/status`: `providers: string[]`, `imageDescriptionEnabled: boolean`,
  `securityLogEnabled: boolean`, `securityLogRetentionDays: number`, `securityLogMaskedIP: boolean`,
  `auditLogRetentionDays: number`. 키·파일 경로·계정 식별자는 반환하지 않는다.
- 웹 `GET /api/legal/status`: 위 공개 필드의 허용 목록과 `available`을 반환한다.
  구버전/미응답은 `available=false`, AI 상태 null이며 ‘없음’으로 추정하지 않는다.
- 최고 관리자 `GET /goapi/admin/system/logs`, `GET /goapi/admin/system/audit`:
  `date=YYYY-MM-DD` (UTC, 기본 오늘), `offset>=0` (기본 0), 페이지당 최대 100건.
  `items`, `next` (없으면 0), `retentionDays`, `maskedIP`, `fullIP`, `integrityChecked`,
  `writeError`, `dropped` 반환. 일반 회원은 기존 관리자 권한 오류 응답으로 차단한다.
- 같은 경로의 `format=csv&purpose=privacy-review|incident-response|authority-submission`:
  해당 날짜 전체 UTF-8 BOM CSV. 날짜는 엄격히 검증하고 Excel 수식 시작 문자를 무력화한다.
  최고 관리자 그룹에서 제출 목적을 확인하며, 응답은 `text/csv`, attachment, no-store다.
  웹 프록시는 인증 갱신 후에도 CSV 본문·파일 헤더를 보존한다.
- 최고 관리자 `POST /goapi/admin/system/audit/review?month=YYYY-MM`: 보관 중인 해당 월 파일의
  무결성을 확인하고 실제 점검 완료의 선언을 감사에 남긴다. 미래 월은 거부한다.
  성공 시 `{success:true, month}`. 웹은 `/api/admin/system/audit-review`로 연결한다.

감사 엔트리는 기본 메타데이터 외 `requestId`, `phase`, `subjects` (내부 회원 번호만),
`purpose`, `reference` (CSV 대상 날짜), `peerSource`, `resultCode`, `previousHash`, `hash`를 가진다.
실행 전·후는 같은 requestId로 대응한다. IP 전달은 명시적 신뢰 CIDR에서의 X-Real-IP만 허용하며
웹도 검증한 주소만 전달한다. 신뢰 설정이 없으면 직접 연결 주소가 기록된다.

관리자 그룹은 유효한 최고 관리자 인증 뒤 감사 미들웨어를 거친다. 의도 기록을 저장할 수 없으면
작업 전 503, 결과 기록 실패는 작업 후 503이므로 후자의 경우 이미 처리되었을 수 있다.
이 경우 변경 요청을 자동으로 반복하지 않는다. 단기 로그 저장 실패로 일반 이용을 차단하지 않는다.
보관·점검·제출·배포 절차는 `SECURITY_LOGS.md`를 따른다. DB 스키마 변경은 없다.

## 게시글 열람 권한 (KVE-2026-4081)

- `GET /board/list`: 게시판의 list 레벨보다 낮으면 `success:false`, `error:"level restriction"`을 반환한다.
  제목·본문 검색의 `totalPostCount`는 글이 아주 많은 게시판에서 처음 찾는 말이면 어림한 값일 수 있다. 쪽 수를 셈하는 데만 쓰고 개수로
  보여 주지 않는다. 뒤에서 마저 세므로 다시 부르면 정확해진다. 검색된 글과 순서는 언제나 정확하다.
  드문 말은 0.3초쯤 찾은 만큼만 먼저 답하고 `isSearching:true`를 함께 준다. 같은 요청을 다시 보내면 이어서 찾은 결과를 받으며,
  `false`가 되면 오래된 글까지 모두 찾은 것이다.
  다른 회원의 비밀글은 제목·본문·대표 이미지를 가리고, 검색 결과와 검색 건수에서 제외한다.
  view 레벨이 부족하거나 view 포인트가 필요한 게시판은 목록의 `content`를 빈 문자열로 준다.
  차단·탈퇴한 계정의 토큰은 비로그인으로 취급한다.
- `GET /home/latest`: 제목·본문 검색이 덜 끝났으면 `result` 옆에 `searching:true`를 준다. 다시 보내면 이어서 찾는다.
  `sinceUid`가 0이면 최신 글부터, 아니면 그 번호보다 오래된 글을 준다.
- 홈 최근글·RSS·작성자 최근글·최근 태그·제목 추천도 같은 기준을 따르고 한 번에 최대 100개를 반환한다.
- `GET /comment/list`, 댓글 작성·답글·도움됐어요, `GET /board/download`는 해당 글의 차단 관계·view 레벨·비밀글 권한을 요구한다.
- `POST /auth/signin`: 같은 계정과 접속 주소에서 10분 안에 10회 실패하면 `code: 10`(`RATE_LIMITED`)을 반환한다.
- `POST /auth/verify`, `POST /auth/user/change-password`: 발급된 코드마다 5회까지만 시도할 수 있다.
- 리프레시 토큰은 갱신 API에서만 유효하고 `Authorization` 헤더에는 쓸 수 없다.
- `PATCH /auth/update`: `password`를 보내면 `currentPassword`도 필요하다. 틀리면 `code: 6`(`NO_PERMISSION`), 회원별로 10분 안에
  10회 틀리면 `code: 10`을 반환하고 아무것도 바꾸지 않는다. 성공하면 다른 기기의 리프레시 토큰을 무효로 하고 새 쿠키를 준다.
  `password`가 비어 있으면 기존처럼 이름·소개·사진만 바꾼다.

## 신고·이용 제한·거래·구매 정보·아이템 (2026-12-25 추가)

기존 요청과 응답은 그대로이고 필드와 endpoint만 추가했다. DB 변경은 `goapi install`이 처리한다.

- **신고**: `POST /auth/user/report/content` `{targetType, targetUid, reason, content}`. `targetType`은 0 회원, 1 글, 2 댓글, 3 메시지다.
  `reason`은 0 기타, 1 스팸, 2 사기, 3 욕설, 4 선정성, 5 개인정보, 6 불법, 7 허위 정보다. 신고자가 볼 수 있는 대상만 받고 당시 내용을
  함께 저장한다. 처리 중인 같은 신고만 중복으로 거부한다.
- **이용 제한**: `POST /admin/report/sanction` `{userUid, reportUid, scopes, days, reason}`. `scopes`는 0 글, 1 댓글, 2 메시지, 3 거래이고
  `days: 0`은 기한이 없다. 본인은 `GET /auth/user/restriction`으로 사유와 종료 시각을 본다.
- **신규 회원 제한**: `GET·PUT /admin/system/policy`의 `newMemberDays`(0이면 꺼짐), `newMemberMaxLinks`, `newMemberChatPartners`,
  `newMemberTradePosts`, `moderationContact`.
- **거래 목록 조건**: `GET /trade/list`와 거래 게시판의 `GET /board/list`는 `status`, `open`, `minPrice`, `maxPrice`, `condition`,
  `shipping`, `location`, `sort`(`priceAsc`·`priceDesc`)를 받는다. 글 보기에는 `watch`, `seller`, `contract`가 추가된다.
- **거래 확인과 후기**: 판매자는 자신에게 메시지를 보낸 회원 중에서 구매자를 지정하고(`POST /trade/contract`), 구매자가 확인하면
  (`PATCH /trade/contract`) 거래가 성립한다. 양쪽은 한 번씩 후기를 쓰며, 둘 다 쓰거나 14일이 지나면 공개된다.
- **구매 게시판**(API 이름은 `deal`): 게시판 type 5. 글 응답에 `deal`이 붙는다. 작성·수정 form 필드는 `dealUrl`, `dealPrice`, `dealOriginalPrice`,
  `dealCurrency`, `dealShop`, `dealCoupon`, `dealEnds`, `dealAffiliate`, `dealOfficialUrl`, `dealPreviewTitle`, `dealPreviewDescription`,
  `dealPreviewImage`다. type 5를 모르는 앱은 일반 게시판으로 표시한다.
- **제품 소개 불러오기**: `POST /editor/link/preview` `{url}`은 작성자가 누를 때만 공개 웹페이지 한 장을 읽는다. 내부망 주소는 거부한다.
  응답의 `url`은 추적용 값을 지운 주소이고, `originalPrice`와 `affiliate`가 추가된다.
- **추적용 값 제거**: `dealUrl`, `dealOfficialUrl`, 아이템의 `officialUrl`은 저장할 때 광고·유입 추적 값을 지운다. 상품과 옵션을 고르는 값은
  남긴다. 알려진 제휴 링크이거나 `dealAffiliate`가 참이면 `fbclid`처럼 클릭을 구별하는 값만 지운다.
- **AI로 구매 정보 채우기**: `POST /editor/ai/assist` `{action:"deal", boardUid, locale, title, content, deal:{url, officialUrl, note, image, current, now}}`.
  구매 게시판(type 5)에서만 쓴다. `image`는 4 MiB 이하의 JPEG·PNG·WebP data URL이며 저장하지 않는다. 결과 `deal`은 저장 전에 작성자가 확인할
  후보값이고, `warnings`는 자료끼리 또는 이미 적은 내용과 다른 점이다. 화면 캡처가 없으면 자료에 실제로 적힌 금액만 돌려준다. 쓸 만한 내용이
  없으면 `no product information could be read` 오류를 주고 포인트를 받지 않는다. 비용은 `pointCosts.deal`(기본 15)이며, 관리자 설정 저장에서
  이 값을 보내지 않으면 기존 값을 유지한다.
- **회원 메모**: `GET /auth/user/memos`는 내가 남긴 메모 `[{userUid, name, firstName, memo, updated}]`를, `PUT /auth/user/memo` `{targetUserUid, memo}`는
  저장한 메모를 돌려준다. 빈 `memo`는 메모를 지운다. 100자, 회원 2,000명까지이며 쓴 사람에게만 보이고 상대에게 알리지 않는다. `name`은 지금 이름,
  `firstName`은 처음 메모할 때의 이름이다. 어느 한쪽이 탈퇴하면 메모도 지운다. 글과 댓글 응답은 바뀌지 않으므로 앱은 `writer.uid`로 찾아 표시한다.
- **출석과 오늘의 활동**: `GET /auth/user/daily`는 `{progress, checkedIn, streak, bestStreak, totalDays, streakBonusDays, checkinPoint,
  streakBonusPoint, missions:[{key, count, target, point, done}], awarded}`를, `POST /auth/user/checkin`은 출석을 기록하고 같은 형식을 돌려준다.
  이미 출석했으면 `awarded`가 0이다. `missions`의 key는 `comment`, `reaction`, `post`다. 날짜는 KST 기준이고, 하루를 빠뜨려도 7일에 한 번은
  연속 기록이 이어진다. 앱은 `point`가 0인 활동을 숨긴다.
- **성장과 포인트**: `GET /auth/user/points`에 `experience`(지금까지 모은 포인트)와 `perks:[{key, level, boardId, boardName, remaining}]`가 추가된다.
  레벨은 `experience`로 정하므로 포인트를 써도 내려가지 않는다. 내역의 action에 `checkin`, `streak`, `mission`, `deal_popular`, `deal_report`가
  추가되고 앞의 세 가지는 게시판이 비어 있다.
- **관심 키워드**: `GET·PUT /auth/user/keywords`, 요청은 `{keywords:[]}`로 전체를 바꾼다. 2~30자, 20개까지다. 제목, 태그, 판매처와 제품 이름,
  아이템 이름에서 찾고, 읽을 수 있는 글만 하루 20번까지 알린다.
- **품절·종료 제보**: `POST /editor/deal/report` `{boardUid, postUid}` → `{reports, closed}`. 글의 `deal`에 `reports`와 `reported`가 추가된다.
  가입 24시간이 지난 회원만 한 번씩 제보하며, 작성자가 다시 열면 이전 제보는 세지 않는다.
- **중복 링크**: `POST /editor/deal/duplicate` `{url, postUid}`는 최근 90일 안에 같은 상품을 올린 글을 3개까지 돌려준다. 글쓰기를 막지 않는다.
- **제휴 링크 레벨**: `GET /editor/config`의 `affiliateMinLevel`보다 레벨이 낮은 회원이 새 제휴 링크를 글, 댓글, 거래, 구매 정보에 넣으면
  `affiliate links require a higher level`로 거부한다. 이미 있던 링크는 수정할 때 그대로 둘 수 있다.
- **활동 정책**: `GET·PUT /admin/system/policy`에 `affiliateMinLevel`(3), `checkinPoint`(5), `streakBonusPoint`(20), `missionPoint`(5),
  `dealRewardCount`(3), `dealRewardPoint`(30), `dealReportCount`(3, 0이면 자동 종료 안 함), `dealReportPoint`(3)가 추가된다. 보내지 않은 값은 유지한다.
- **댓글 이모티콘**: 댓글 작성과 답글에 `stickerUid`를 보내면 서버가 본문 끝에
  `<p><img class="nubo-sticker" src="/upload/stickers/…" alt="[이모티콘]"/></p>`를 붙인다. 이때 `content`는 비어 있어도 된다. 본문에 직접 넣은
  이모티콘 이미지는 지우고, 댓글을 수정할 때 이미 있던 것은 남긴다. 이 필드를 모르는 앱에서는 댓글 속 이미지로 보인다.
- **이모티콘 묶음**: `GET /sticker/list?sort=popular|latest&keyword=&page=`(공개, 12개씩)는 `{enabled, minLevel, price, creatorPoint, items, total}`을,
  `GET /sticker/mine`은 `items` 대신 `owned`와 `made`를 준다. 묶음은 `{uid, name, description, status, reason, created, writer, holders, owned,
  stickers:[{uid, path}]}`이고 `status`는 0 검토 중, 1 공개, 2 거절, 3 내려감이다. `POST /sticker/acquire` `{uid}`는 포인트를 쓰고 받는다.
  `POST /sticker/submit`은 multipart `name`(2~20자), `description`(100자), `consent=true`, `images[]`(3~40장, 한 장 2 MiB, PNG·JPG·GIF·WebP)다.
  `DELETE /sticker/cancel?uid=`는 공개되지 않은 내 묶음을 지운다.
- **기본 이모티콘**: 묶음의 `builtIn`이 참이면 받지 않아도 모든 회원의 `owned`에 들어 있고 포인트를 쓰지 않는다. `writer.uid`는 0이다. `goapi install`이
  한 번만 추가하며, 관리자가 내리면 다시 추가하지 않는다. `크레파스 로봇`과 `크레파스 로봇 영화관`의 설명에는 안드로이드 로봇의 출처 표시(CC BY 3.0)가 들어 있으므로
  앱에서도 묶음을 소개할 때 설명을 함께 보여 준다.
- **이모티콘 검토**: `GET /admin/sticker/list?status=&page=&keyword=`, `PATCH /admin/sticker/review` `{uid, status, reason}`. 거절과 내리기에는
  사유가 필요하다. 내리면 파일을 지우고 쓴 포인트를 돌려준다. 신고의 `targetType` 4가 이모티콘 묶음, 5가 아이템 후기다.
- **다시 알림**: `PUT /board/reminder` `{postUid, remindAt}`은 밀리초 시각에 알림을 보낸다. 0이면 지운다. 1년 안, 50개까지다.
  `GET /board/reminder/list`는 `[{postUid, boardId, title, remindAt}]`이다.
- **검색 노출**: `GET /home/sitemap`은 로그인 없이 본문까지 볼 수 있는 게시판·글·아이템을 `{boards, posts, items}`로 준다(글은 최근 2만 개, 1분에 30번). v2.2.0부터 게시판의 `name`·`info`, 글의 `title`, 아이템의 `name`이 추가된다. 웹은 이것으로 `/sitemap.xml`과 `/llms.txt`를 만든다. RSS의 글 주소는 `/board/<id>/<uid>`다.
- **지난 글 다시 소개**: `PUT /board/spotlight` `{postUid, on}`은 글을 이틀 동안 `GET /home/spotlight`(최대 4개, 홈 최근글과 같은 형식)에 올린다.
  운영자는 모든 일반 글을, `spotlightMinLevel` 이상 회원은 올린 지 3일이 지난 다른 회원의 글을 하루에 하나 올릴 수 있다. 같은 글은 30일에 한 번이다.
  `GET /board/followup?postUid=`는 `{remindAt, spotlightEnds, canSpotlight, canManage}`를 준다.
- **이모티콘·소개 정책**: `GET·PUT /admin/system/policy`에 `stickerMinLevel`(2, 0이면 이모티콘 끔), `stickerPrice`(50), `stickerCreatorPoint`(20,
  가격을 넘지 않음), `spotlightMinLevel`(5, 0이면 관리자만)이 추가된다. 보내지 않은 값은 유지한다. `perks`의 key에 `sticker`와 `spotlight`,
  포인트 내역의 action에 `sticker`와 `sticker_sale`이 추가된다.
- **탈퇴 회원 기록**: `GET /admin/user/withdrawn?keyword=&page=`, `GET·DELETE /admin/user/withdrawn/:uid`. UID 1만 쓸 수 있고 감사 기록에 남는다.
- **없는 글**: `GET /board/view`는 지운 글에도 `post does not belong to this board`를 돌려주고, 웹은 이때 404로 응답한다.
- **아이템 등록**: `POST /item/request`는 회원에게는 승인 대기, UID 1에게는 바로 공개로 처리한다. 검색어는 이름, 브랜드, 종류 이름에서 찾는다.
- **아이템**: 글쓰기와 수정의 `itemUids`(쉼표로 구분)로 글을 연결한다. 빈 값은 연결을 모두 지우고, 필드가 없으면 그대로 둔다. 글 보기에는
  `items`가 추가된다. `GET /item/view?slug=`의 `redirect`가 있으면 합쳐진 아이템이므로 그 주소로 이동한다.
- **아이템 후기** (v2.2.0): 한 회원이 한 아이템에 하나만 남긴다. `PUT /item/review` `{itemUid, status, satisfaction, bought, detail,
  reason, good, bad, answers}`는 있으면 고친다. `status`는 0 쓰는 중, 1 예전에 씀이고 `satisfaction`은 1~5(0은 고르지 않음), `bought`는
  `2026-03`이나 `2026` 또는 빈 값이다. `detail`은 100자, `reason`·`good`·`bad`는 500자까지다. 글쓰기 제한, 금지어, 신규 회원 링크 수,
  제휴 링크 규칙을 적용한다. `answers`는 `[{name, options}]`이며 종류의 `questions`에 없는 질문과 답은 버린다.
  `GET /item/review?itemUid=`는 내 후기(없으면 `null`), `DELETE /item/review` `{uid}`는 쓴 회원과 UID 1만 쓸 수 있다.
  `GET /item/reviews?itemUid=|userUid=|kind=&question=&answer=&sinceUid=&bunch=`는 `{summary, items}`를 준다. 대상 셋 가운데 하나는 꼭
  필요하고, `summary`는 `{count, using, rated, average, answers}`다. `GET /item/reviews/brief?slugs=a,b`(60개까지)는 후기가 있는 아이템만
  `{slug, count, using, average, latest}`로 준다. 승인 전 아이템의 후기는 요청한 회원에게만 보이고(`pending`), 서로 차단한 회원의 후기는
  개수에서도 빠진다. 글자는 HTML 특수문자가 바뀐 채로 온다.
- **후기 질문**: `GET /item/kinds`에 `questions: [{name, options}]`가 추가된다. `POST /admin/item/kind`에 이 필드가 없으면 저장된 질문을 그대로 둔다.

## 로그인한 뒤 보던 화면으로 돌아오기

- `GET /auth/{google|naver|kakao}/request?redirect=`: `redirect`는 이 사이트의 화면 주소(`/`로 시작, 500자까지, `/auth/`는 제외)다. 마치면 그 화면으로 보낸다. 없거나 맞지 않으면 첫 화면으로 보낸다. 규칙은 GOAPI `utils.ReturnPath`와 웹 `app/utils/returnPath.ts` 두 곳에 있고 함께 바꾼다.
- 마치지 못하면 `/auth/login?oauth=stopped`, 새 가입을 받지 않으면 `/auth/login?oauth=closed`로 보내며 `redirect`를 이어 준다.
- `GET /auth/signup/status`의 `oauthProviders`는 켜 둔 소셜 로그인의 이름이다(`["google", "naver", "kakao"]`). 웹은 여기 있는 단추만 보여 준다.

## 네이버 계정 연결

- 네이버 로그인은 네이버 고유 ID(`user_oauth_identity`)로만 기존 회원을 찾는다. 이메일만 같은 회원이 있으면 로그인시키지 않고
  `/auth/login?oauth=naver-link`로 보낸다.
- `GET /auth/naver/status` (로그인): `{ available, linked }`
- `POST /auth/naver/link` (로그인): `{ url }`을 반환하고 10분간 유효한 일회용 state 쿠키를 저장한다. 브라우저를 `url`로 이동시키면
  완료 후 `/user/{uid}?naver=linked|conflict|failed`로 돌아온다.
- `DELETE /auth/naver/link` (로그인): 연결을 해제한다.

## 다른 프로그램에서 옮긴 사이트 (2026-12-28, 워드프레스는 v2.11.0)

`goapi import-gnuboard5`, `import-rhymix`, `import-wordpress`로 옮긴 사이트에서 쓰는 확장이다. 모두 추가 필드라서 예전 앱은 무시해도 된다.

- `GET /auth/signup/status`의 `importedLogin`이 `true`면 `POST /auth/signin`의 `id`에 메일 대신 예전 아이디를 보낼 수 있다. 로그인 화면은 메일 형식 검사를 풀고 안내를 바꾼다. 처음 로그인할 때 예전 방식의 비밀번호를 bcrypt로 바꿔 저장한다.
- 비밀 댓글(`status` 2)은 댓글쓴이, 글쓴이, 게시판 관리자에게만 내용을 준다. 다른 사람에게는 `content`를 정해진 문구로 바꾸고 `hidden: true`를 붙인다. `/comment/list`와 `/board/view?comments=`에 똑같이 적용한다.
- `/board/view`의 `images[].written`이 `true`면 `description`은 AI가 아니라 사람이 쓴 사진 설명이다.
- `GET /home/imported-post`는 예전 게시판 이름과 글 번호(`id`) 또는 짧은 주소의 제목(`slug`)으로 `{boardId, postUid}`를 찾는다. 없으면 `result`가 `null`이다. 라이믹스에서 옮긴 사이트에서는 게시판 이름 없이 `id`만으로도, 번호 없이 `board`만으로도 찾는다. 게시판만 찾으면 `postUid`가 0이다. 웹 서버가 예전 주소를 301로 넘길 때 쓴다.
  - v2.11.0부터 `slug`만으로도 찾는다. 답에 `categoryUid`(분류의 옛 주소)와 `page`(고정 화면의 `slug`)가 더해질 수 있다. `board`가 `~category`나 `~page`면 `id`나 `slug`로 워드프레스의 분류와 페이지만 찾는다. 옮겨 온 것이 하나도 없는 사이트는 `error`가 `Nothing was imported`이고, 웹은 10분 동안 다시 묻지 않는다.
- 메일이 없던 회원에게 넣은 `.invalid` 주소로는 메일을 보내지 않고, 단체 메일 대상에서도 뺀다.

## 동의 기록·소식 받기·연락받을 메일 (2026-12-28)

기존 요청과 응답은 그대로다. 예전 앱은 바꾸지 않아도 가입하고 로그인할 수 있다.

- **가입할 때**: `POST /auth/signup`과 `POST /auth/verify`의 `consent`(선택)에 `{termsVersion, privacyVersion, age14, newsletter}`를 보내면 회원이 만들어질 때 기록한다. `newsletter`는 묻지 않았으면 뺀다. `false`는 거절로 남는다. **`consent`를 넣을 때는 `application/json`으로 보낸다.** 폼으로 보내면 오류 없이 두 문서의 날짜가 사라진다.
- **내 동의**: `GET /auth/user/consent`는 `{latest, newMember, loginEmail, contactEmail, blocked, history}`를 준다. `latest`는 종류별 마지막 기록이다. `newMember`가 참이고 `latest.terms`가 없으면 약관 동의를 한 번 물어본다. `blocked`는 메일을 보내지 않는 까닭이다(`relay` 애플 가리기 메일, `none` 주소 없음, 빈 값이면 보낸다. 그 밖의 값은 되돌아오거나 신고되어 막힌 주소이며 Resend가 준 이유를 그대로 전하므로 값의 종류에 기대지 않는다).
- **동의 남기기**: `POST /auth/user/consent`, 요청 `{items:[{kind, version, granted}], source}`. `kind`는 `terms`, `terms_seen`, `privacy`, `age14`, `newsletter`이고, `source`는 `signup`, `welcome`, `notice`, `card`, `profile`, `write`, `mail`이다. 응답은 위와 같다.
- **연락받을 메일**: `POST /auth/user/contact` `{email}`이 6자리 코드를 보내고(하루 5번), `POST /auth/user/contact/verify` `{code}`로 확정한다(코드마다 5번, 10분). `DELETE /auth/user/contact`는 로그인 메일로 되돌린다.
- **메일 속 링크**: `GET /auth/newsletter?token=`과 `POST /auth/newsletter` `{token, granted}`. 로그인하지 않아도 되며 소식 받기만 바꾼다.
- **관리자**: `GET·PUT /admin/system/notice`(소식 메일), `PUT /admin/system/legal` `{kind, version, effective}`(시행일, 빈 값이면 예약 취소), `GET /admin/user/consent/:uid`.
- `/skin/settings`에 `legalInstalled`, `legalSchedule`(JSON 문자열), 소식 메일을 켠 사이트에서만 `newsletterIntro`가 더해진다.
- **앱이 읽는 약관 정보**: 웹 `GET /api/legal/versions`(공개, `Resp` 포장 없음)는 `{terms:{current, reagree, announcement}, privacy:{current, announcement}, mailReady, newsletterIntro}`를 준다. `current`는 지금 시행 중인 문서의 날짜로, 동의를 남길 때 쓴다. `announcement`는 예정되었거나 시행한 지 30일이 안 된 변경 `{version, effective, started, change, notice:{ko,en}}`이고 없으면 `null`이다. 마지막 약관 동의가 `reagree`보다 앞서면 글을 쓸 때 다시 동의를 받는다(빈 값이면 해당 없음). `mailReady`가 거짓이면 연락받을 메일을, `newsletterIntro`가 비어 있으면 소식 받기를 묻지 않는다. 시행일을 읽지 못하면 503이며 앱은 동의 기록만 건너뛴다. 개인정보 처리 현황을 주는 `/api/legal/status`와는 다른 조회다.
- 단체 메일을 준비하면(`/admin/mail/campaign/:uid/prepare`) 전체 회원이 아니라 소식 받기에 동의한 회원만 대상이 된다.

## 게시판 규칙, 설정 복사, 분류 바꾸기 (v2.9.0)

- `GET`·`PUT /admin/board/rule` `{boardUid, rule, header, footer}`: 게시판 규칙과 위아래 안내 글. `rule`은 `lockCommented`, `lockDays`, `ownOnly`, `alwaysSecret`, `minLength`, `maxLength`, `maxFiles`, `maxFileMb`이고 0과 `false`는 정하지 않았다는 뜻이다. 저장한 `rule`, `header`, `footer`는 게시판 설정(`config`)에 함께 실린다.
- `ownOnly`를 켜면 그 게시판의 보통 글이 모두 비밀글로 바뀐다. 관리자가 아니면 목록에는 공지와 자기 글만 오고, 남의 글을 열면 `only your own posts can be read on this board`가 온다. 이전·다음 글과 앞뒤 글은 비운다.
- 길이, 첨부, 잠금은 게시판 관리자에게 적용하지 않는다. 어기면 `content is shorter than N characters`, `content is longer than N characters`, `only N files can be attached`, `attached files must be NMB or smaller`, `posts with comments cannot be changed on this board`, `posts and comments this old cannot be changed on this board` 가운데 하나가 온다.
- `POST /admin/board/copy` `{boardUid, id, name}`: 설정, 분류, 추가 항목, 글 양식, 규칙이 같은 게시판을 만들고 번호를 돌려준다. 글은 복사하지 않는다.
- `POST /board/manage`의 `action`에 `category`를 더했다. `categoryUid`는 같은 게시판의 분류여야 한다.

## 수정 기록, 주소 막기, 별명 규칙 (v2.9.0)

- `GET /board/revisions?boardUid=&postUid=`: 고치기 전의 내용 목록 `[{uid, title, content, editor, created}]`. 최신순이고 `content`는 비어 있다. `GET /board/revision`에 `revisionUid`를 더하면 본문까지 준다. 글쓴이와 게시판 관리자만 볼 수 있다.
- `POST /board/revision/restore`와 `DELETE /board/revision` `{boardUid, postUid, revisionUid}`. 되돌리면 제목과 본문만 바뀌고, 바뀌기 전 내용이 기록에 남는다. 잠긴 글, 쓰기 권한, 금지어는 글을 고칠 때와 똑같이 확인한다.
- 기록은 제목이나 본문이 달라질 때만 남고 글마다 30개까지다. 넘치면 맨 처음 것은 두고 오래된 것부터 지운다. 글을 지우거나 회원이 탈퇴하면 함께 지운다.
- `GET`·`PUT`·`DELETE /admin/system/ip-block`: `{items: [{uid, address, memo, created, expires}], current, unknown}`. 저장은 `{address, memo, days}`이고 `days` 0은 풀 때까지다. 주소는 `203.0.113.7`, `203.0.113.0/24`, `203.0.113.*`로 적는다. IPv4는 /16, IPv6는 /32보다 넓게 막을 수 없고, IPv6 주소 하나는 /64로 막는다.
- 막은 주소에서 읽기는 되고, 가입·로그인·쓰기 요청에는 `this network address is blocked by the site administrator`가 온다. 소셜 로그인은 `/auth/login?oauth=blocked`로 돌려보낸다. 최고 관리자는 막지 않는다. 방문자 주소를 구분하지 못하는 서버(`unknown: true`)에서는 동작하지 않으므로 `NGINX_CLIENT_IP.md`를 먼저 따른다.
- 운영 정책에 `forbiddenNames`와 `nameChangeDays`를 더했다. 어기면 `this name cannot be used`, `the name can be changed again in N days`가 온다. 첫 변경은 기다리지 않는다. 소셜 로그인으로 가입할 때 쓸 수 없는 이름이면 `회원 xxxxxxxx`로 가입된다.

## 공지 창, 메뉴, 고정 화면, 운영자 (v2.9.0)

- `/skin/settings`에 `siteMenu`와 `sitePopups`(둘 다 JSON 문자열)가 더해진다. 정하지 않았으면 없다. `sitePopups`에는 지금 보여 줄 창만 담긴다.
  - `siteMenu`: `{groups: [{id, label, boards: [{id, hidden}]}], links: [{key, label, url, hidden}]}`. 여기 없는 게시판과 메뉴는 원래 순서로 뒤에 둔다. `key`가 `link:`로 시작하면 운영자가 더한 메뉴이고 `url`은 `/`로 시작하거나 http(s) 주소다. 메뉴에서 숨긴 게시판도 주소로는 열린다.
  - `sitePopups`: `[{uid, title, content, starts, ends, enabled, homeOnly}]`. 시각은 밀리초, `ends` 0은 끌 때까지다.
- `GET /home/page/:slug`: 고정 화면 `{uid, slug, title, content, folded, hidden, created, modified}`. 공개하지 않은 화면은 최고 관리자와 `Site` 메뉴를 맡은 회원에게만 준다. `/home/sitemap`에 공개한 화면 `pages: [{slug, name, modified}]`가 더해진다.
- 관리: `GET /admin/site/pages`, `GET`·`PUT`·`DELETE /admin/site/page`, `POST /admin/site/image`(`images[]`), `GET`·`PUT /admin/site/popups` `{popups}`, `PUT /admin/site/menu`. 공지 창과 메뉴는 전체를 한 번에 저장하며 60KB를 넘을 수 없다.
- `GET`·`PUT /admin/staff` `{userUid, menus}`: 관리 메뉴를 맡긴다. 맡길 수 있는 것은 `Board`, `User`, `Badge`, `Report`, `Item`, `Sticker`, `Site`, `Logs`이고 빈 목록은 모두 거둔다. 맡은 메뉴는 로그인과 `/auth/load` 응답의 `adminMenus`에 실린다.
  - 어떤 요청이 열리는지는 GOAPI `staff_service.go`의 `staffRoutes`에 적는다. **새 관리 요청은 여기 적기 전까지 최고 관리자만 쓸 수 있다.** 삭제, 비밀번호 변경, 탈퇴 회원, 감사 기록, 회원 목록 받기는 적지 않는다.
  - 운영자가 최고 관리자, 다른 운영자, 자기 자신의 정보·권한·제재를 바꾸면 `only the site administrator can manage this member`가 온다.
- `GET /admin/user/export`: 회원 목록 엑셀 파일(.xlsx). 최고 관리자만 쓸 수 있고 관리자 감사 기록에 남는다.
- 게시판 `rule`에 `mailNewPost`를 더했다. 새 글이 올라오면 게시판 관리자에게 메일을 보낸다. 게시판마다 한 시간에 20통까지이고, 자기 글에는 보내지 않으며, 비밀글은 제목과 본문을 적지 않는다.

## 회원 그룹 (v2.10.0)

- 회원을 묶고, 게시판을 그 그룹에게만 연다. 게시판을 묶는 그룹(`/admin/group/*`)과는 다르다. 아래 관리 요청은 모두 최고 관리자만 쓸 수 있고 `staffRoutes`에 적지 않는다.
- `GET /admin/member-group/list`: `[{uid, name, memo, created, members, boards}]`. `boards`는 이 그룹을 쓰는 게시판의 이름이다.
- `PUT /admin/member-group/save` `{uid, name, memo}`(새 그룹은 `uid` 0), `DELETE /admin/member-group/remove?uid=`: 둘 다 바뀐 목록을 돌려준다. 게시판이 쓰는 그룹은 지울 수 없다(`boards still use this member group`).
- `GET /admin/member-group/users?uid=&keyword=&page=`: `{items: [{uid, name, profile, id, level, added}], total}`(한 쪽 30명). `PUT` `{groupUid, users, on}`은 회원을 넣거나 뺀다.
- `GET /admin/member-group/user?userUid=`, `PUT` `{userUid, groups}`: 회원 한 명이 든 그룹 번호 목록.
- `GET /admin/board/gate?boardUid=`, `PUT` `{boardUid, scope, groups}`: `scope`는 0 모두에게, 1 그룹만 들어오기, 2 쓰기만 그룹. 최고 관리자와 그 게시판의 관리자는 그룹에 들지 않아도 된다.
- 그룹에 들지 않은 사람이 열거나 쓰면 `this board is open to member groups only`가 온다. 그룹에서 빠진 회원은 전에 쓴 글을 고칠 수 없지만 지울 수는 있고, 그 게시판의 소식도 받지 않는다.
- 로그인과 `/auth/load` 응답에 `memberBoards: [{group, id, type, name, info}]`가 더해진다. 그룹만 들어가는 게시판 가운데 이 회원이 들어갈 수 있는 것이며, 없으면 빠진다. `/home/sidebar/links`와 `siteMenu`는 모두에게 같은 값을 주므로 닫힌 게시판을 담지 않는다. 메뉴를 그리는 앱은 둘을 합쳐 보여 준다.
- `/editor/config`에 `writeDenied`가 더해진다. 레벨이나 회원 그룹 때문에 새 글을 쓸 수 없으면 그 까닭(오류 문구)이 오고, 쓸 수 있으면 없다. 웹은 글쓰기 화면 대신 까닭을 보여 준다.
- **새 조회를 만들 때**: 그룹에 맡긴 게시판은 `level_*`이 254로 올라간다. 글이나 게시판을 모아 보여 주는 조회는 `ContentViewer.Clause`로 거르고, 한 게시판의 권한은 `checkBoardAction`으로 확인한다. 레벨만 견주는 조회에는 닫힌 게시판이 나오지 않는다. `TestGroupOnlyBoardIsInvisibleToOutsidersMySQL`에 새 화면을 더한다. 게시판 레벨은 253까지 정할 수 있다.

## 익명 게시판 (v2.10.0)

- 글과 댓글을 모두 공용 회원 하나("익명")의 이름으로 저장한다. 누가 썼는지는 DB에도 없다. 게시판 설정(`/board/list`, `/board/view`, `/editor/config`의 `config`)에 `anonymous: true`가 온다.
- `GET /admin/board/anonymous?boardUid=`, `PUT` `{boardUid}`: `{boardUid, anonymous, hasPosts, typeOk}`. 최고 관리자만 켤 수 있고 끌 수는 없다. 글이 한 번도 없었던 일반 게시판과 갤러리만 된다.
- **열쇠**: 글쓴이는 회원 번호가 아니라 `X-Nubo-Anonymous-Key` 헤더로 가린다. 값은 글마다 새로 만든 무작위 32바이트를 16진수 소문자 64자로 적은 것이고, 서버는 글 번호와 섞은 해시만 저장한다. 그 글을 쓰고, 고치고, 지우고, 거기에 댓글을 달 때 같은 열쇠를 보낸다.
  - `/editor/write`, `/editor/modify`, `/editor/load/post`, `/editor/remove/attached`, `/board/remove/post`, `/comment/write`, `/comment/reply`, `/comment/modify`, `/comment/remove`에 보낸다. 쿼리나 본문에 넣으면 웹 서버 기록에 남을 수 있으므로 헤더로만 받는다.
  - 서버는 글의 열쇠를 알려 주지 않는다. "내 글인지"는 앱이 스스로 기억해야 한다. 웹은 `localStorage`의 `nubo-anonymous-keys`에 둔다.
  - 열쇠를 보내지 않는 옛 앱은 `anonymous boards need a newer app or a web browser`를 받는다.
- 댓글에 `alias`가 온다. 0은 글쓴이, 1부터는 그 글 안에서만 쓰는 번호다. `writer.name`도 "글쓴이", "익명 1"로 온다.
- 게시판 관리자도 남의 익명 글과 댓글은 고칠 수 없고 지울 수만 있다. 관리자가 올리는 공지는 익명이 아니라 자기 이름으로 저장한다.
- 쓸 수 없는 것(`not available on anonymous boards`): 반응, 도움이 됐어요, 스크랩, 투표, 이모티콘, 비밀글과 비밀 댓글, 아이템 연결, 임시 저장함, AI 도움, 다시 알림, 지난 글 소개, 글 옮기기와 복사. 첨부는 사진만 되고 촬영 정보를 지운다. 한 회원이 한 시간에 글 5편, 댓글 30개, 본문 사진 30장까지 올릴 수 있으며 서버 메모리에서만 센다.
- 앱도 익명 게시판에서는 쓰는 중인 제목이나 태그를 `/editor/suggestion/*`에 보내지 않고, 요청에 회원 번호를 넣지 않는다. 주소는 웹 서버 기록에 IP와 함께 남는다.
- `/auth/user/info`는 공용 회원에 `anonymous: true`를 붙인다. 앱은 대화, 차단, 메모 단추를 감춘다.
- **새 기능을 만들 때**: 회원 번호나 정확한 시각을 저장하는 기능은 `refuseAnonymous`로 막거나 `anonymousWriter`와 `models.WrittenAt`을 쓴다. `TestAnonymousBoardKeepsNoTraceMySQL`이 모든 표의 회원 번호 칸과 시각 칸, 저장한 파일, 기록 파일을 훑으므로 새 기능의 요청도 여기에 더한다.

## 회원 제안 (v2.11.0)

- 회원이 어떤 화면에 대해 고칠 곳이나 써 본 느낌을 보내고, 운영자가 승인한 것만 보인다. 사이트마다 켜며 처음에는 꺼져 있다. 화면에는 `SuggestionBox`(`target`은 그 화면의 주소)를 놓는다.
- `kind`: 0 고칠 곳, 1 써 본 느낌, 2 없는 것 추가. `status`: 0 기다림, 1 공개(회원이 쓴 그대로 보인다), 2 본문에 반영(글은 감추고 이름만 남긴다), 3 싣지 않음.
- `GET /suggestion/list?target=`: `{enabled, items, helpers}`. 누구나 볼 수 있다. 공개한 제안과 본문에 반영된 제안을 한 회원이 온다. 운영자의 답(`answer`)은 비어 있다.
- `GET /suggestion/mine`, `POST /suggestion/save` `{target, title, kind, content, source}`, `DELETE /suggestion/remove?uid=`: 로그인해야 한다. 댓글을 쓸 수 있는 회원이 하루 10개까지 보낸다. `target`은 `/`로 시작하는 이 사이트의 주소, `content`는 5~1,000자, `source`는 비우거나 http(s) 주소다. 제 것은 언제든 지울 수 있고 탈퇴하면 모두 지운다.
- `GET /admin/suggestion/list?status=&page=`(한 쪽 20개), `PUT /admin/suggestion/review` `{uid, status, answer}`, `GET`·`PUT /admin/suggestion/setting` `{enabled}`: 관리 메뉴 `Suggestion`을 맡은 회원도 쓸 수 있다. 운영자는 회원의 글을 고칠 수 없다. 싣지 않을 때는 까닭(`answer`)이 꼭 필요하다.
- 알림 종류 18은 새 제안(최고 관리자에게), 19는 확인이 끝난 제안(보낸 회원에게)이다. 글과 관계없으므로 `postUid`가 0이다.
