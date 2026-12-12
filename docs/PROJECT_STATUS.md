# NUBO project status

## Active goal

- 다국어(i18n, 한국어·영어) 지원의 GOAPI 백엔드 운영 배포(`nubohub.org`, `sensta.me`) 및 실제 브라우저 QA.

## Recent completion

- **다국어(i18n) 아키텍처·한국어/영어 전면 적용 및 원격 배포 자동화 (2026-12-12, GOAPI `d6d1a1a`~`068a6d7`, NUBO `2cad8e6`~`0ac4608`)**:
  - **GOAPI 백엔드**: `{prefix}user.locale VARCHAR(16)` 컬럼 및 재실행 가능한 `InstallSchema` 마이그레이션, BCP-47 로케일 검증·정규화(`pkg/utils/locale_util.go`), `/auth/load`·`/auth/signin` `locale` 반환 및 `PATCH /auth/locale` 전용 엔드포인트 추가.
  - **GOAPI 원격 배포 스크립트**: `~/github/goapi.git/scripts/deploy-goapi.sh` 추가 (`./scripts/build-ubuntu22.sh` 공식 빌드 + `rsync` + 선택적 `--install` + tmux `window_id` 기반 재시작 + `/ready` 20초 헬스체크 및 `bin/goapi.prev` 자동 롤백). `.env.deploy`·`.env.deploy.sensta` 구성 완료.
  - **NUBO 프론트엔드 i18n 코어**: 확장 가능한 언어팩 레지스트리(`app/locales/{types,ko,en,index}.ts`), `useI18n` 컴포저블, SSR 쿠키(`nubo-locale`)·`Accept-Language` 자동 감지 및 `<html lang>` 플러그인(`app/plugins/i18n.ts`), 로그인·세션 복원 시 서버 `user.locale` 양방향 동기화, `LocaleSwitcher` 컴포넌트(헤더 드롭다운·모바일 메뉴·프로필 시트).
  - **UI·정책·관리자 전면 번역 및 프론트엔드 운영 배포**: `nubo-minimal-*` 스킨 전체(레이아웃·홈·센스타홈·로그인·에러·게시판·뉴스·블로그·갤러리·프로필·관리자 콘솔), 공용 Tiptap 에디터 9개 컴포넌트·댓글 노드·리액션·알림, 법적 문서 전문(`terms.en.json`, `privacy.en.json`, `disclaimer.en.json`)·운영 현황·고객지원·계정삭제 페이지에 한/영 즉시 전환 적용 후 `nubohub.org`·`sensta.me` 프론트엔드 배포 완료(`HTTP 200`).

- **공용 Tiptap 에디터 툴바 전면 개편 (2026-12-12, `376b927`, `27b014d`)**:
  긴 글 작성용 Sticky 상단 툴바(`sticky top-14`), 선택 텍스트 플로팅 바(`NuboEditorBubbleBar`),
  표 전용 원클릭 컨텍스트 바(`NuboEditorTableBar`) 및 6×6 그리드 피커(`NuboEditorTableMenu`),
  이미지 크기(25/50/75/100%/원본)·정렬(좌/중/우)·alt·삭제 바(`NuboEditorImageBar`),
  Shiki(VS Code 엔진) 19개 언어 선택·실시간 미리보기·복사 바(`NuboEditorCodeBar`),
  YouTube 반응형 임베드(`NuboEditorYoutubeDialog`), 글머리·번호 목록·형광펜·구분선·글자색
  프리셋/초기화·서식 지우기·하단 상태 바를 구축했다. 모든 명령에 스크롤 위치 보존을 적용했고
  `useSanitize`에 `data-align`·`data-youtube-video`를 허용했다.

- **사진가 전용 홈·뉴스 매거진 미니멀 스킨 및 원격 배포 자동화 (2026-12-12, `f2c4284`~`52196e1`)**:
  - `nubo-minimal-sensta-home`: 대형 피처드 2장 + 4열 사진 전시 그리드, 게시판 타입별 자동 큐레이션,
    선택적 `NUXT_PUBLIC_IOS_APP_URL`/`NUXT_PUBLIC_ANDROID_APP_URL` 앱 링크.
  - `nubo-minimal-news-board`: 피처드 톱 기사 + 3열 매거진 카드 그리드 + 기사형 상세.
  - `scripts/deploy-frontend.sh`: 로컬 빌드 + `rsync` + tmux 프론트엔드 창 재시작 + 20초 헬스체크
    및 실패 시 `.output-prev` 자동 롤백. `sensta.me`의 중복 `internal` 브랜치를 제거해 순정 `main`으로
    전환 완료(`goapi` 백엔드 무중단 유지).

- **NUBO 미니멀 디자인 시스템 및 기본 스킨 10종 구축 (2026-12-12, `102e9aa`~`2efee09`)**:
  OKLCH 라이트/다크 토큰(`app/assets/css/theme.css`)과 공용 유틸리티(`app/assets/css/tailwind.css`)를
  도입하고 기본 스킨 10종(`nubo-minimal-*`)을 기본값으로 전환했다. 기존 `nubo-basic-*`·`nubo-advance-*`
  호환성과 GOAPI 계약은 유지된다.

- **주요 이전 완료 요약 (2026-09 ~ 2026-12)**:
  - 어드밴스 갤러리 미리보기·IME 안전 태그 입력(12-03), 로그 삭제 제거·KST 기준 표시(11-12),
    개인정보 운영 현황·보안 감사 로그·공통 서비스 정책(11-09~11-10), Nuxt 4.6.4/Tailwind 4.3.5 등
    의존성 업데이트(11-09, `docs/DEPENDENCY_UPDATES.md` 참조), 다층 댓글 스레드·리액션 10종·
    문단 정렬·hydration 안정화·관리자 전환 구조 정리.

## Current decisions

- **응답 언어**: 제품 소유자가 영어로 입력하더라도 기본적으로 한국어로 응답한다 (`AGENTS.md`).
- **원격 배포 전략**: `nubohub.org`, `sensta.me` 모두 구형 QEMU CPU(`cpu64-rhel6`, SSE2)이므로
  서버에서 직접 `npm run build`를 돌리지 않고 로컬에서 빌드한 `.output`을 `scripts/deploy-frontend.sh`로
  `rsync` 배포한다. 서버별 대상은 gitignored `.env.deploy`, `.env.deploy.sensta`에 분리한다.
- **의존성 고정**: Vite 8은 저사양(2 CPU/2GB) 빌드 정지 재현으로 `rolldown-vite 7.3.1` 유지,
  Unovis는 SSR 오류로 `1.6.7` 유지 (`docs/DEPENDENCY_UPDATES.md`).
- **GOAPI 바이너리**: 공식 배포 바이너리는 항상 형제 GOAPI 저장소의 `./scripts/build-ubuntu22.sh`로만
  빌드한다.

## Open findings

- 기존 ESLint 경고 49개(대부분 `components/ui`의 `vue/require-default-prop` 및 레거시 `v-html` 3건)가
  남아 있으며 신규 오류 0을 유지 중이다.
- MapLibre/Zod audit 취약점 및 주요 major 의존성 이행은 후속 과제로 남아 있다 (`docs/DEPENDENCY_UPDATES.md`).
- Market 제작자 device-code token 발급·폐기와 제출 심사 API 최종 계약은 인증 CLI 작업 전에
  `nubohub-market` 저장소와 함께 재확정이 필요하다.

## Verification

- GOAPI (`~/github/goapi.git`): `go vet ./...`, `TestEnsureUserLocaleSchema`, `TestNormalizeLocale`, `TestChangeUserLocaleNormalizesAndRejectsInvalidTag`, `TestUpdateMyLocaleHandlerUpdatesAndValidatesLocale`, `bash -n scripts/deploy-goapi.sh` 통과 (2026-12-12)
- NUBO `npm run lint`: 오류 0, 기존 경고 49개 유지 (2026-12-12)
- NUBO `npm run typecheck`: 통과 (2026-12-12)
- NUBO 테스트: `i18n`(4), `i18n-reactive`(1), `support-page`(2), `legal-documents`(9), `admin-access`(3), `admin-navigation`(6), `editor-*`/`comment-node`/`reaction-picker` 포함 전체 관련 테스트 통과 (2026-12-12)
- NUBO 프로덕션 빌드 및 프론트엔드 운영 배포: `npm run build` (25.5s) 후 `nubohub.org`, `sensta.me` 양쪽 `HTTP 200` 헬스체크 통과 (2026-12-12)

## Next action

1. `docker` 그룹이 적용된 새 셸에서 `~/github/goapi.git/scripts/deploy-goapi.sh --env-file .env.deploy --install` 및 `--env-file .env.deploy.sensta --install --skip-build`로 양쪽 서버에 GOAPI 백엔드와 `user.locale` DB 마이그레이션을 반영한다.
2. `nubohub.org`·`sensta.me`에서 한국어/영어 즉시 전환, 로그인 사용자 `locale` 서버 동기화, 정책/관리자 콘솔 영어 표시를 브라우저 QA한다.
