# NUBO project status

## Active goal

- v2.0.3 운영 안정화.
- 아이템 중심 커뮤니티 확장(`docs/ITEM_COMMUNITY_PLAN.md`)을 운영 사이트에서 확인하고 다듬는다.

## Recent completion

- **활동 보상·품절 제보·탈퇴 기록·NUBO 소개 홈 (2026-12-25, NUBO `8124423`·`74aab37`, GOAPI `2994a05`, 같은 날 두 사이트 배포)**: 출석과 연속 기록, 오늘의 활동, 레벨별로 열리는 기능을 추가하고 레벨을 지금까지 모은 포인트로 정하게 바꿨다. 구매 글에는 품절·종료 제보, 같은 상품 링크 안내, 추천 보상을 넣었고, 관심 키워드가 들어간 새 글을 알린다. 제휴 링크는 레벨 3부터 올릴 수 있다. 보상과 기준은 `/admin/system`에서 바꾼다. 탈퇴 회원의 가입·거래·제재 기록은 기한 없이 분리 보관하고 최고 관리자만 회원 관리에서 열람·삭제한다. `nubohub.org`는 게시판을 쌓아 보는 소개 화면과 `/install` 설치 안내로 바꾸고 블록 테마를 회색 계열에 파랑 하나로 정리했다. DB는 백업한 뒤 추가 변경만 적용했다.

- **회원 메모 (2026-12-25, NUBO `c8677bf`, GOAPI `ae26683`, 같은 날 두 사이트 배포)**: 다른 회원에게 나만 보는 메모를 붙인다. 회원 번호에 붙으므로 상대가 이름을 바꿔도 목록, 글, 댓글, 알림, 프로필에 계속 보인다. 처음 메모할 때의 이름도 남긴다. DB는 백업한 뒤 `user_memo` 테이블만 추가했다. 함께 없는 글과 지운 글이 빈 화면(200) 대신 404로 응답하게 했고, 구매 글 상세의 "(선택)" 문구와 공식 페이지 없는 "공식 소개" 제목을 고쳤다.

- **링크 추적용 값 제거·AI로 구매 정보 채우기 (2026-12-25, NUBO `252d0b4`, GOAPI `ebd57c1`, 같은 날 두 사이트 배포)**: 구매 링크와 공식 페이지 주소를 저장할 때 추적용 값을 지우고 상품 옵션과 제휴에 필요한 값은 남긴다. 구매 글쓰기에서 포인트(기본 15, `/admin/ai`에서 변경)를 쓰면 AI가 두 페이지, 붙여 넣은 설명, 화면 캡처를 읽어 빈칸을 채우고 서로 다른 내용을 알려 준다. 쓸 만한 결과가 없으면 포인트를 받지 않는다. DB 구조 변경은 없다.

- **아이템 안내·구매 게시판 이름 (2026-12-25, NUBO `0a07bba`, GOAPI `88e37ee`, 같은 날 두 사이트 배포)**: 제품 소유자가 아이패드에서 검토한 의견을 반영했다. 아이템 관리에 종류와 아이템의 차이와 예시를 넣고, 글쓰기에서 최근 아이템을 고르거나 바로 등록할 수 있게 했다. Safari에서 날짜 칸이 넘치던 배치를 고쳤고, 화면 이름을 "특가"에서 "구매"로 바꿨다. 스킨 키 `nubo-minimal-deal`과 API의 `deal`은 그대로다.

- **중고거래·특가·아이템·악성 이용자 대응 (2026-12-25, NUBO `b23347a`, GOAPI `11c5766`, 같은 날 `nubohub.org`·`sensta.me` 배포)**: 매물 조건 검색, 찜, 매물별 대화, 구매자 확인과 거래 후기, 특가 게시판(type 5), 공식 페이지에서 제품 소개 불러오기, 아이템 페이지(`/item`), 글·댓글·메시지 신고, 기능별 기간 제한, 신규 회원 제한, 글별 검색·공유 정보를 추가했다. DB는 배포 전에 백업하고 `--install`로 추가 변경만 적용했다.

- **답글 알림·사진 순서 수정 (2026-12-24, GOAPI `448f201`, 같은 날 `nubohub.org`·`sensta.me` 배포)**: 답글을 받은 댓글 작성자에게 알림과 푸시를 보내고, 여러 장을 올려도 올린 순서를 지킨다. 푸시 데이터에 게시판 `boardId`를 추가했다. DB·웹 변경은 없다. SENSTA Android 2.2.0 실기기 테스트에서 찾은 문제다.

- **NUBO v2.0.3 설치 마법사 수정 릴리스 (2026-12-23, GOAPI `d4eeb6f`)**: `nubo setup`이 웹과 GOAPI에 서로 다른 주소를 쓰던 문제와 비밀번호의 `$`·`#`·공백이 잘리던 문제를 고쳤다. `nubohub.org`·`sensta.me`에도 배포했다.

- **NUBO v2.0.2 계정 보안 릴리스 (2026-12-23, NUBO `914145a`, GOAPI `b755ec2`)**: 아래 비밀번호·네이버 로그인 보강을 공식 런타임으로 게시하고 `nubohub.org`·`sensta.me`에 배포했다.

- **비밀번호 변경·네이버 로그인 보강 (2026-12-23, GOAPI `8eee1f3`)**: 프로필에서 비밀번호를 바꿀 때 현재 비밀번호를 확인하고 다른 기기의 세션을 끊는다. 네이버 로그인은 이메일 대신 네이버 고유 ID로 회원을 찾으며, 기존 회원은 로그인한 뒤 프로필에서 연결한다. DB 변경은 없다.

- **NUBO v2.0.1 보안 릴리스 (2026-12-23, NUBO `7f6ba53`, GOAPI `1886d5d`)**: KVE-2026-4081 수정본을 공식 런타임으로 게시하고 `nubohub.org`·`sensta.me`에 배포했다. v2.0.0은 npm 10에서 `npm ci`가 실패해 자동 빌드가 중단됐고 런타임이 v1.3.2에 머물러 있었다. 잠금 파일을 고쳤으며, 의존성을 바꾼 뒤에는 Node 22의 npm으로도 `npm ci`를 확인한다.

- **리액션 개편·블록 스킨 색 정리 (2026-12-23)**: 리액션을 20종으로 늘리고 `ReactionPicker`를 디스코드식으로 바꿨다. 빈 하트와 받은 리액션이 개수와 함께 칩으로 보이고, 칩을 누르면 바로 남기거나 취소하며, `+` 버튼에 마우스를 올리면 전체 목록이 열린다. 한 사람이 한 대상에 하나만 남기는 규칙은 그대로다. 블록 스킨은 파랑·노랑 두 색과 IBM Plex Sans KR SemiBold로 바꿨다.

- **블록·전시실 스킨 세트 (2026-12-23)**: 미니멀 계열과 별도로 커뮤니티용 `nubo-block-*` 5종(레이아웃, 홈, NUBO 소개 포함 홈, 게시판, 블로그)과 사진용 `nubo-exhibit-*` 3종(레이아웃, 홈, 갤러리)을 추가했다. 제목 글꼴 IBM Plex Sans KR·Hahmlet(OFL)은 `public/fonts`에서 직접 제공한다. 적용은 관리자가 `/admin/skins`와 `/admin/boards`에서 선택한다.
- **옛 썸네일 깨짐 수정 (2026-12-23)**: 작은 파일과 큰 파일의 이름이 다른 예전 업로드(`sensta.me` 6,112장)가 목록·검색에서 404가 되던 `getPreviewImage` 변환을 고쳤다.

- **KVE-2026-4081 및 후속 보안 점검 (2026-12-22, GOAPI `34c9e9a`~HEAD, 2026-12-23 `nubohub.org`·`sensta.me` 배포 완료)**:
  - 게시글 목록·검색·최근글·RSS·태그·작성자 최근글에 게시판 레벨과 비밀글 권한을 적용했다. 권한이 없으면 목록 API는 `level restriction`을 반환하고, 보기 레벨·포인트가 필요한 게시판의 목록은 본문을 비운다.
  - 인증 코드·로그인 시도 제한, 리프레시 토큰의 액세스 토큰 대용 차단, OAuth 이메일 확인, 댓글 수정 정제, 댓글·다운로드 열람 권한, 업로드 확장자 제한, Go 1.27.5 적용.
  - 사내 SENSTA 폐쇄로 쓰임이 없어진 `/sync` 동기화 API와 `SYNC_SECRET_KEY`를 제거했다. 기존 `.env`에 남은 값은 무시되므로 지워도 된다.
  - 로그인 제한은 계정과 접속 주소 기준이므로 `NUBO_TRUSTED_PROXY_CIDRS` 설정이 필요하다 (`docs/NGINX_CLIENT_IP.md`). 기존 서버의 Nginx `/upload/` 블록에는 `deploy/nginx/nubo.conf.in`의 보안 헤더를 직접 추가해야 한다.

- **NUBO v2.0.0 — AI 글쓰기 어시스턴트·포인트 순환 경제·Pi 스타일 TUI·미니멀 단일화·보상 루프·운영 정책 (2026-12-13, GOAPI `84071b0`~`9ef81ab`, NUBO `ac57c8e`~HEAD)**:
  - **Phase 1 — AI 글쓰기 어시스턴트 & 예산/포인트 통제 + 멀티 프로바이더·사내망 게이트웨이**:
    - GOAPI: OpenAI 공식 API(`gpt-6-luna` / `gpt-6-luna-pro` / `gpt-6.2-sol`), OpenRouter, Google Gemini, Ollama, 사내 OpenAI 호환 엔드포인트(`OPENAI_BASE_URL`), 추론 강도(`AI_REASONING_EFFORT`), 커스텀 HTTP 헤더(`OPENAI_CUSTOM_HEADERS`, CRLF 인젝션 차단), 사내 사설 SSL 인증서 검증 건너뛰기(`OPENAI_INSECURE_SKIP_VERIFY` / `verify=False` 대응), 실시간 연결 테스트(`POST /admin/ai/test`), 월별 USD 예산 하드 캡(`0` = 사내 무제한), 기능별 포인트 차감·타인 글 첫 리액션 포인트 보상.
    - NUBO: `NuboEditorAiDrawer.vue`(아웃라인·초안 검토·원클릭 맞춤법 반영·제목/태그 추천·선택 문장 톤 다듬기), `/admin/ai` 프로바이더·추천 모델 프리셋·추론 강도·커스텀 헤더 행 편집·사설 SSL 토글·연결 테스트·월별 비용/예산/포인트 정책 관리 화면.
  - **Phase 2 — 미니멀 스킨 단일화 & Pi 스타일 `nubo` TUI**:
    - 구형 `nubo-basic-*`/`nubo-advance-*` 16종 및 실패한 Market API·CLI 코드 전면 정리(-14,000여 줄, 번들 -24%, 빌드 18.4s, ESLint 경고 49→41), 기존 DB 스킨 키의 미니멀 자동 폴백 유지, `nubo-minimal-admin` 단독 구성 및 `nubo-minimal-trade` 전환.
    - `tools/nubo`: Charm `bubbletea/v2` 기반 Pi 스타일 테트리스 블록 조립 `NUBO` 로고 애니메이션, 대화형/비대화형 `nubo setup` 최초 설치 마법사(`0600` 권한 `.env`/`.env.goapi` 안전 생성·난수 시크릿 자동 발급·AI 모드 선택), `nubo doctor` 상태 진단 명령 구축.
  - **Phase 3 — 살아있는 커뮤니티 보상·소통 루프**:
    - GOAPI: 일반 회원 Lv.1~8 자동 등업 엔진(Lv.9 관리자 승격 원천 차단), 커뮤니티 업적 5종 추가(`first-photo`, `active-writer-10`, `kind-commenter-10`, `beloved-post`, `helpful-neighbor`), `GET /auth/user/points` 포인트 내역·성장 진행도 API, 댓글 `@멘션` 알림, `POST /comment/helpful` '도움됐어요' 감사 보상.
    - NUBO: 프로필 `UserPointProgressCard.vue`(레벨 진행 바 + 포인트 적립/소모 내역), `CommentNode.vue` '도움됐어요' 감사 버튼.
  - **Phase 4 — 실전 관리자 운영 정책 (`/admin/system`) + 프론트/백엔드 의존성 최신화 & GOAPI 성능 최적화**:
    - GOAPI/NUBO: 재빌드 없이 DB 런타임으로 관리하는 커뮤니티 운영 정책(사이트명·소개, 금지어 필터, 글/댓글 도배 방지 쿨다운, 자동 등업 포인트 기준, 감사 보상 포인트) 및 v2.0.0 릴리즈 발행(`https://github.com/sirini/nubo/releases/tag/v2.0.0`).
    - NUBO 프론트엔드: `Vite 8.4.2`·`Nuxt 4.7.1`·`Tiptap 3.35.2`·`Reka UI 2.12.0`·`Pinia 4.1`·`VueUse 15.1` 최신화(빌드 15.1s), 글쓰기/글수정 새로고침 404 수정, 관리자 AI 전원 Switch 추가.
    - GOAPI 백엔드(`01dd847`): Fiber `v3.7.0`·MySQL `v1.11.0`·OpenAI `v3.111.0`·`goccy/go-json` 도입, Brotli/Gzip 압축·Graceful Shutdown, MySQL `interpolateParams=true`, 홈 피드 N+1(141→6 병렬 배치)·첨부 이미지 `LEFT JOIN`(3N+1→1)·태그 `JOIN`(N+1→1), 게시글 보기/목록 병렬 조회, `site_setting` 인메모리 캐시, 정규식/Bluemonday 싱글턴화(`go test -race` 통과).

- **다국어(i18n) 아키텍처·한국어/영어 전면 적용 및 공용 Tiptap 에디터 개편 (2026-12-12)**:
  - `user.locale` DB 마이그레이션·양방향 동기화, 한/영 언어팩 전면 적용, Sticky Tiptap 에디터·버블바·표·이미지·Shiki 코드·YouTube 임베드 구축, 원격 배포 스크립트(`scripts/deploy-frontend.sh`, `goapi/scripts/deploy-goapi.sh`) 완성.

## Current decisions

- **커머스 범위 (2026-12-25)**: 결제·주문·배송은 NUBO에서 처리하지 않고 외부 구매 링크로 연결한다. 사진, 사용기, 매물을 모으는 아이템 페이지를 확장의 중심으로 둔다.
- **응답 언어**: 제품 소유자가 영어로 입력하더라도 기본적으로 한국어로 응답한다 (`AGENTS.md`).
- **스킨 표준**: `nubo-minimal-*`(기본값), `nubo-block-*`, `nubo-exhibit-*` 세 계열을 공식 스킨으로 유지하며, 외부 스킨 마켓플레이스/다운로드·업로드 기능은 지원하지 않는다.
- **원격 배포 전략**: `nubohub.org`, `sensta.me` 모두 구형 QEMU CPU(`cpu64-rhel6`, SSE2)이므로 로컬에서 빌드한 `.output`을 `scripts/deploy-frontend.sh`로 `rsync` 배포하고, GOAPI 공식 바이너리는 항상 형제 저장소의 `./scripts/build-ubuntu22.sh`로만 빌드한다.
- **의존성 고정**: 로컬 빌드 + `rsync` 배포 체제 전환으로 구형 `rolldown-vite 7.3.1` 우회를 제거하고 공식 **Vite 8.4.2 · Nuxt 4.7.1 · Vue 3.5.47 · Tiptap 3.35.2 · Reka UI 2.12.0 · Pinia 4.1.0 · VueUse 15.1.0**으로 최신화했다. Unovis(`1.6.7`)와 Zod(`3.25.76`)·`@nuxt/test-utils`(`4.1.0`)만 호환성 사유로 유지 중이다 (`docs/DEPENDENCY_UPDATES.md`).

## Open findings

- AI로 구매 정보 채우기는 제품 소유자가 운영 사이트에서 써 보고 쓸 만하다고 확인했다. 첫 결과에서 모델명의 "울트라"가 빠져 지시문을 고쳤으며, 고친 뒤의 결과와 화면 캡처 인식은 아직 확인하지 않았다.
- 출석, 키워드 알림, 품절 제보, 탈퇴 기록 화면은 자동 테스트와 렌더링 테스트로만 확인했다. 로그인해 쓰는 흐름은 운영 사이트에서 확인해야 한다.
- 다른 커뮤니티에서 가져올 기능 후보는 `docs/COMMUNITY_BENCHMARK.md`에 있고 아직 정하지 않았다.
- 회원 메모는 웹에만 있다. SENSTA 앱에는 아직 표시되지 않는다.
- 알리익스프레스는 HTML에 가격과 사양이 없고 쿠팡 등은 자동 접속을 막는다. 알리 주소에 붙은 가격 값이나 화면 캡처로 보완한다.
- 새 거래·특가·아이템·신고 화면은 렌더링 테스트로만 확인했다. 실제 브라우저에서 로그인해 쓰는 흐름과 모바일 화면은 아직 확인하지 않았다.
- 날짜 칸 수정은 실제 아이패드 Safari에서 아직 확인하지 않았다.
- `nubo-minimal-deal/preview.png`는 게시판 스킨의 이미지를 임시로 쓴다. 실제 화면으로 바꿔야 한다.
- SENSTA 앱은 알림 type 5~14의 문구를 아직 모르고, 출석과 키워드 알림 화면이 없다.
- 탈퇴 회원 기록의 무기한 보관은 제품 소유자의 결정이다. 개인정보보호법 제21조의 파기 의무와 맞는지, 개정한 약관·개인정보처리방침을 회원에게 미리 알려야 하는지 법률 확인이 필요하다. 거래 중개 고지와 제휴 표시 문구도 마찬가지다.
- 네이버로만 가입한 기존 회원은 고유 ID가 저장되어 있지 않아 비밀번호 찾기로 로그인한 뒤 프로필에서 한 번 연결해야 한다.
- 기존 ESLint 경고 41개(모두 `components/ui`의 `vue/require-default-prop`)가 남아 있으며 신규 오류 0을 유지 중이다.
- MapLibre/Zod audit 취약점 및 주요 major 의존성 이행은 후속 과제로 남아 있다 (`docs/DEPENDENCY_UPDATES.md`).

## Verification

- NUBO `74aab37`·GOAPI `2994a05`: Vitest 235개, typecheck, ESLint 오류 0(기존 경고 41), 빌드, `go test`(MySQL 통합 포함), `go vet` 통과. 소개 홈과 `/install`은 브라우저 화면으로 데스크톱·모바일·어두운 화면을 확인했다. 두 사이트에 배포한 뒤 공개 화면·API·이미지 응답과 바이너리 해시 확인 (2026-12-25)

- NUBO `b23347a`·GOAPI `11c5766`: Vitest 212개, typecheck, ESLint 오류 0(기존 경고 41), 빌드, `go test ./...`(MySQL 통합 포함), `go vet ./...`, 직전 버전 DB에서 `install` 두 번 실행 통과. 두 사이트에 배포한 뒤 공개 화면·API·업로드 이미지 응답과 바이너리 해시 확인. 로그인이 필요한 새 기능은 운영 사이트에서 확인하지 않았다 (2026-12-25)
- GOAPI `448f201`: `go test ./...`, `go vet ./...`, 서비스 `-race` 테스트, Ubuntu 22.04 공식 빌드 통과. 두 사이트에 배포한 뒤 첫 화면·API·업로드 이미지 응답 확인 (2026-12-24)
- v2.0.3: 공개 저장소를 새로 받아 `setup` → `download` → `install` → 빌드 → 로그인까지 빈 DB에서 확인, Ubuntu 22.04·24.04 검사 통과 (2026-12-23)
- v2.0.2: 공개 저장소를 새로 받아 `./bin/nubo download`로 GOAPI `b755ec2` 설치 확인(운영 서버의 바이너리와 동일), Ubuntu 22.04·24.04 검사 통과. 실제 네이버 계정으로 연결·로그인하는 과정은 아직 확인하지 않았다 (2026-12-23)
- v2.0.1: 공개 저장소를 새로 받아 `./bin/nubo download`로 GOAPI `1886d5d` 설치 확인, Ubuntu 22.04·24.04 검사 통과 (2026-12-23)
- GOAPI `4b19873`: `go test ./...`, `go vet ./...`, MySQL 리액션 통합 테스트, Ubuntu 22.04 공식 빌드 통과 (2026-12-23)
- NUBO Web `ae9e07c`: typecheck·ESLint 오류 0(기존 경고 41), Vitest 189개 통과 (2026-12-23)
- `nubohub.org`·`sensta.me`: 배포 후 공개 화면·API·업로드 이미지·리액션 20종 표시 확인. 제품 소유자가 새 스킨과 리액션 화면, 앱 재로그인을 확인했다 (2026-12-23)
- NUBO CLI (`tools/nubo`): `go vet ./...`, `go test -v ./...` 통과 (2026-12-13)

## Next action

1. 실제 네이버 계정으로 연결, 로그아웃, 네이버 로그인을 확인한다.
2. 운영 사이트에서 다른 계정의 답글 알림과 여러 장 업로드 순서를 확인한다(GOAPI `448f201`).
3. iOS에 리액션과 소식을 옮긴다(`sensta-ios.git/docs/ANDROID_2_2_PARITY.md`). Android는 2.2.0에서 지원한다.
4. 운영 사이트에서 구매 게시판과 아이템을 만들고, 판매 글 작성 → 문의 → 구매자 지정 → 확인 → 후기 흐름을 확인한다.
5. 스팸이 있으면 `/admin/system`에서 신규 회원 제한을 켠다(기본은 꺼짐).
