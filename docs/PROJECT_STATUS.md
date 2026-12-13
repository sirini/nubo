# NUBO project status

## Active goal

- NUBO v2.0.0(`goapi` + `nubo`)의 운영 서버 배포(`nubohub.org`, `sensta.me`) 및 브라우저 QA.

## Recent completion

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

- **응답 언어**: 제품 소유자가 영어로 입력하더라도 기본적으로 한국어로 응답한다 (`AGENTS.md`).
- **스킨 표준**: NUBO v2부터 `nubo-minimal-*` 계열(한/영 다국어 완비)을 유일한 공식 스킨 표준으로 유지하며, 외부 스킨 마켓플레이스/다운로드·업로드 기능은 지원하지 않는다.
- **원격 배포 전략**: `nubohub.org`, `sensta.me` 모두 구형 QEMU CPU(`cpu64-rhel6`, SSE2)이므로 로컬에서 빌드한 `.output`을 `scripts/deploy-frontend.sh`로 `rsync` 배포하고, GOAPI 공식 바이너리는 항상 형제 저장소의 `./scripts/build-ubuntu22.sh`로만 빌드한다.
- **의존성 고정**: 로컬 빌드 + `rsync` 배포 체제 전환으로 구형 `rolldown-vite 7.3.1` 우회를 제거하고 공식 **Vite 8.4.2 · Nuxt 4.7.1 · Vue 3.5.47 · Tiptap 3.35.2 · Reka UI 2.12.0 · Pinia 4.1.0 · VueUse 15.1.0**으로 최신화했다. Unovis(`1.6.7`)와 Zod(`3.25.76`)·`@nuxt/test-utils`(`4.1.0`)만 호환성 사유로 유지 중이다 (`docs/DEPENDENCY_UPDATES.md`).

## Open findings

- 기존 ESLint 경고 41개(모두 `components/ui`의 `vue/require-default-prop`)가 남아 있으며 신규 오류 0을 유지 중이다.
- MapLibre/Zod audit 취약점 및 주요 major 의존성 이행은 후속 과제로 남아 있다 (`docs/DEPENDENCY_UPDATES.md`).

## Verification

- GOAPI (`~/github/goapi.git`): `go vet ./...`, `configs`·`utils`·`handlers`·`routers`·`ai_service`·`reward_service`·`policy_service` 테스트 전부 통과 (2026-12-13)
- NUBO CLI (`tools/nubo`): `go vet ./...`, `go test -v ./...` 27개 테스트 전부 통과 (2026-12-13)
- NUBO Web: `npm run lint`(오류 0, 경고 41), `npm run typecheck`, `npx vitest run`(전체 통과), `npm run build` 통과 (2026-12-13)

## Next action

1. `docker` 그룹이 적용된 셸에서 `~/github/goapi.git/scripts/deploy-goapi.sh --env-file .env.deploy --install` 및 `--env-file .env.deploy.sensta --install --skip-build`로 GOAPI v2.0.0 바이너리와 DB 스키마(`user.locale`, `site_setting`, `ai_usage_log`, `comment_helpful`, `point_history.created`, 신규 업적 5종)를 반영한다.
2. `./scripts/deploy-frontend.sh --env-file .env.deploy` 및 `--env-file .env.deploy.sensta`로 NUBO v2.0.0 프론트엔드를 운영 서버에 반영한다.
3. 운영 브라우저에서 관리자 `/admin/ai`·`/admin/system` 설정, 에디터 AI 백지 깨기·초안 검토·문장 다듬기, 프로필 포인트 성장 바, 댓글 '도움됐어요'·`@멘션` 알림을 최종 QA한다.
