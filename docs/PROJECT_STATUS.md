# NUBO project status

## Recent completion

- 공용 Tiptap 에디터 툴바 전면 개편(2026-12-12):
  긴 글 작성 시 화면 상단에 고정되는 Sticky 툴바(`sticky top-14`), 텍스트 선택 시 커서 위에
  나타나는 플로팅 빠른 서식 바(`NuboEditorBubbleBar`), 표 안에서 자동 노출되는 원클릭 표 편집
  바(`NuboEditorTableBar`), 6×6 그리드 표 삽입 피커(`NuboEditorTableMenu`), 이미지 선택 시
  크기(25/50/75/100%/원본)·정렬(좌/중/우)·대체 텍스트(alt)·삭제를 제공하는 `NuboEditorImageBar`,
  코드 블록 안에서 Shiki(VS Code 엔진) 19개 언어 선택·실시간 구문 강조 미리보기·복사를 제공하는
  `NuboEditorCodeBar`, YouTube 반응형 임베드 다이얼로그(`NuboEditorYoutubeDialog`), 글머리·번호
  목록·형광펜·구분선·글자색 프리셋/초기화·서식 지우기·하단 상태 바를 추가했다.
  `useSanitize`에 `data-align`·`data-youtube-video` 속성을 허용해 상세 화면에서도 동일하게 렌더링된다.
  모든 툴바·표·이미지·코드 명령에 `@mousedown.prevent` + `scrollIntoView: false` + 스크롤 위치 복원을
  적용해 편집 시 스크롤 점프를 제거했다. lint(기존 경고 49개·오류 0), typecheck, 에디터 4개 테스트
  파일(12개 테스트), production build 통과.

- 사진가 전용 홈·뉴스 매거진 미니멀 스킨 및 원격 배포 자동화(2026-12-12):
  `nubo-minimal-sensta-home`(대형 피처드 2장 + 4열 사진 전시 그리드, 게시판 타입별 자동 큐레이션,
  선택적 `NUXT_PUBLIC_IOS_APP_URL`/`NUXT_PUBLIC_ANDROID_APP_URL` 앱 링크)과
  `nubo-minimal-news-board`(피처드 톱 기사 + 3열 매거진 카드 그리드 + 기사형 상세)를 공식 `main`에
  추가했다. `scripts/deploy-frontend.sh`로 로컬 빌드·`rsync`·tmux 프론트엔드 재시작·실패 시 자동 롤백을
  구성하고, `sensta.me`의 중복 `internal` 브랜치를 제거해 순정 `main`으로 전환했다.
  lint(기존 경고 49개·오류 0), typecheck, `skinRegistry` 10개 테스트, production build 통과.

- NUBO 미니멀 디자인 시스템 및 `nubo-minimal-*` 기본 스킨 시리즈 전면 구축(2026-12-12):
  사진·글 중심의 무채색 라이트/다크 OKLCH 컬러 토큰(`app/assets/css/theme.css`)과 공용
  타이포그래피·표면 유틸리티(`app/assets/css/tailwind.css`)를 도입하고, NUBO 전체 기본 스킨
  시리즈 10종(`nubo-minimal-layout`, `nubo-minimal-gallery`, `nubo-minimal-blog`,
  `nubo-minimal-board`, `nubo-minimal-home`, `nubo-minimal-login`, `nubo-minimal-profile`,
  `nubo-minimal-privacy`, `nubo-minimal-error`, `nubo-minimal-admin`)을 구축해 기본값으로
  전환했다. 기존 `nubo-basic-*`·`nubo-advance-*` 호환성과 GOAPI 계약은 그대로 유지된다.
  lint(기존 경고 49개·오류 0), typecheck, 단위 테스트 119개, skinRegistry·admin Nuxt 테스트,
  production build를 통과했다. 다음은 제품 소유자의 브라우저 시각 QA(라이트/다크, 갤러리·블로그·
  게시판·홈·인증·프로필·관리자 콘솔)다.

- 어드밴스 갤러리 작성·수정(2026-12-03): 새로 선택한 사진과 기존 첨부 사진에 마우스·키보드
  미리보기를 추가했다. 태그는 쉼표·스페이스·Enter로 확정하며 여러 태그를 한 번에 붙여넣을 수
  있다. 태그 입력 중 Enter는 폼 제출을 막고 한글 IME 조합은 유지한다. GOAPI의 썸네일·태그
  저장 계약을 재사용한다. lint(기존 경고 49개), typecheck, 전체 테스트 181개, build를 통과했다.
  다음은 운영 반영 후 작성·수정 화면 QA다.

- 로그 삭제 제거·한국 시간 표시(2026-11-12): GOAPI `3676f92`에서 기록 삭제 API·로직을 제거하고
  웹 삭제 UI·BFF도 제거했다. 방문·감사의 자동 만료 없는 계속 보관은 유지한다. 시각은 KST
  `YYYY-MM-DD HH:mm:ss`, 기본 날짜·조회·CSV·통계·월별 점검도 KST 기준이다. 기존 UTC 원문과
  HMAC 봉인은 재작성하지 않고 두 UTC 날짜에 걸친 KST 범위를 검증한다. 구 timezone 생략 API는 UTC 호환.
  KST 자정·연말·인접 파일 변조·월별 점검·이전 pending 봉인의 읽기 전용 호환·삭제 API 부재를 확인했다.
  웹 lint(기존 49개 경고)·typecheck·178개 테스트·build, GO 관련 4패키지 race·전체 vet,
  공식 Ubuntu 22/24·qemu64/max runtime 검증 통과. Go 전체의 기존 실패 2건은 동일하다.
  개인정보처리방침 11/11 전문을 보존하고 11/12 안내를 개정했다. 실제 IP 설정은
  `docs/NGINX_CLIENT_IP.md`, 바이너리 해시는 `docs/SECURITY_LOGS.md`. 운영 서버에는 적용하지 않았다.

- 개인정보 운영 현황·로그·홈 정책 링크(2026-11-10): 실제 백엔드 설정에 따라 외부 연동 없음/업체 목록,
  OpenAI 썸네일→검색 텍스트 기능의 비활성/활성/미확인을 구분한다. 11/9 방침을 보존했다.
  GOAPI `b638c09`은 단기 로그(기본 7일)와 관리자 감사(기본 732일), HMAC 연결·일별 봉인,
  대상 회원 번호·제출 목적·실행 전후 기록, 조회·CSV·월별 점검 확인, 신뢰 프록시 IP 처리를 제공한다.
  기본·고급 홈 양쪽에 사이드/하단 링크를 배치하고 공통 footer 중복을 제거했다.
  FE lint(49개 기존 경고)/typecheck/전체 164개 테스트·후속 관련 15개/build, GO 변경 패키지 race·vet,
  공식 Ubuntu 22/24·qemu 호환 빌드 및 실제 MySQL+공식 바이너리+웹의 감사·CSV·점검·재시작 검증 통과.
  Go 전체의 기존 studio SQL·reaction 권한 테스트 2건 실패는 변경 전 코드에서도 재현했다.
  웹·GOAPI·systemd unit 동시 배포와 신뢰 프록시/실제 위탁·국외 이전 상세 설정이 필요하다.
  근거·제약·절차는 `docs/SECURITY_LOGS.md`. 운영 배포는 하지 않았다.

- 공통 서비스 정책(2026-11-09): 하단에 이용약관·개인정보처리방침·책임의 한계와 법적고지
  링크를 배치하고 햄버거의 기존 약관·개인정보 링크를 이동했다. 사진·EXIF·회사 식별정보,
  권리침해 접수·이의신청·삭제·외부 연동 등을 보강하고 기존 개인정보/약관 전문을 버전 주소에 보존.
  운영 주체·담당자·메일·주소·위탁/이전/보유기간 상세는 공개 `.env` 설정으로 분리했다.
  lint(기존 경고 49개), typecheck, 전체 156개 테스트, build 및 production HTTP 6경로
  (현행 3종·이전 2종·미등록 버전 404), runtime 환경 변수 반영 통과. API·GOAPI 변경 없음.
  배포처는 실제 처리 상세·공지/시행일을 채워야 한다. 설정·개정 절차는 `docs/LEGAL_POLICIES.md` 참조.

- 의존성 업데이트(2026-11-09): Nuxt 4.6.4/Nitro 2.13.6, Tiptap 전체 3.33.0,
  Vue 3.5.45, Tailwind 4.3.5, Shiki 4.6.0 등 적용. Node 요구 조건·설치 도구도 동기화.
  Vite 8.3.7은 2 CPU/2GB에서 transform 정지를 재현해 기존 rolldown-vite 7.3.1 유지.
  같은 제한에서 최종 build 25.7초/최대 1.83GiB/OOM 0, lint(기존 경고 49개), typecheck,
  154개 테스트, nuboctl Go 테스트와 GOAPI 계약 검사 통과. API 변경 없음.
  Unovis 1.8 SSR 오류로 1.6.7 유지; 기존 MapLibre/Zod audit 취약점과 다른 major 이행은
  후속 과제로 남는다. 근거·버전 고정 사유는 `docs/DEPENDENCY_UPDATES.md` 참조.

- 관리자 전환 구조 정리(2026-10-31): 각 Nuxt 페이지가 메뉴를 provider에 전달하도록 변경해 전역 라우트 감시·공용 메뉴 변경을 제거했다. 권한 확인 전후 DOM 루트를 유지하고 스킨·패널의 비동기 로딩을 로컬 Suspense로 격리했다. 실제 레이아웃·게시판·관리자·홈 스킨을 사용하는 링크 클릭, 7개 메뉴, 게시판 편집 대상 변경, history, 로딩 중 이탈 테스트를 추가했다. 전체 154개, lint(기존 경고 49개), typecheck, build 및 운영 모드 전환 테스트 통과. GOAPI 계약 변경 없음.

- GOAPI Mac 빌드 도우미(2026-10-31): Docker가 중지된 Mac에서 Colima를 시작한 뒤 공식 Ubuntu 22 빌드 스크립트를 실행한다. 원격 main의 최신 변경을 병합했다. Ubuntu 22 공식 빌드 및 runtime 검증 완료. go vet 통과, 원격 코드의 전체 테스트에서 studio SQL mock과 reaction 권한 테스트 두 건 실패.

- 게시판 목록 복귀(2026-10-31): 기본 게시판·블로그·갤러리·거래와 고급 블로그·갤러리에서 상세 진입 시 목록 페이지를 전달하고 목록 버튼 및 경로 탐색에서 복원한다. 직접 진입은 1페이지로 이동한다. lint(기존 경고 49개), typecheck, 단위 108개, build 통과. 실제 브라우저 확인이 남아 있다. GOAPI 계약 변경 없음.

- 글쓰기 이미지 URL 추가(2026-10-20): 입력란이 읽기 전용 `computed`에 연결되어 URL이 저장되지
  않던 문제를 쓰기 가능한 바인딩으로 수정했다. 다이얼로그 입력→Tiptap 이미지 삽입 통합 테스트를
  추가했고 lint(기존 경고 49개), typecheck, 단위 138개, Nuxt 32개, build를 통과했다.
  GOAPI 계약·저장 형식 변경은 없다.
- 글쓰기 Tiptap 문단 스타일(2026-10-20): H1~H4 선택값이 숫자로 전달되어 문자열만 처리하는
  핸들러에서 무시되던 문제를 수정했다. 공용 게시글 에디터의 본문↔H1~H4 전환 테스트를 추가했고
  lint(기존 경고 49개), typecheck, 단위 137개, Nuxt 31개, build를 통과했다.
  서버 요청·저장 형식은 변경하지 않았다.

## Active goal


- 관리자 운영 재확인: 보고된 `parentNode` 예외는 DOM 기반 재현 테스트에서 동일하게 발생하지 않았다. 전환 구조는 정리했으며 실제 브라우저 접근이 거부되어 운영 화면 검증은 수행하지 못했다. 다음은 배포 후 게시판 관리 진입·메뉴 이동·홈 복귀·콘솔 확인이다.

- 댓글 스레드 선 정리(2026-09-28): 공용 `CommentNode`에서 부모 아바타 아래 선·자식 엘보·
  형제 레일의 구간을 분리해 중복 칠하기를 없앴다. 중간 형제의 레일은 자손 전체를 지나 다음
  형제까지 이어지고, 마지막 형제·깊이 상한의 불필요한 선은 숨긴다. 모바일 들여쓰기와 엘보
  좌표를 같은 변수로 맞췄다. lint/typecheck/단위 106개/Nuxt 30개/build 통과.
  다음은 제품 소유자의 모바일·데스크톱 화면 QA(깊은 답글, 형제, 접기)다.

- 프론트엔드 hydration 안정화(2026-09-28): 홈·검색 초기 hydration에서 SSR Pinia 피드를 재조회하며
  비우지 않도록 하고, 새 피드는 조회 성공 후 교체한다. 게시글 상세는 서버·클라이언트 첫 조회의
  `needUpdateHit=false`를 일치시키고 조회수 기록은 마운트 후 별도 요청으로 처리한다. 공개 날짜 표시는
  서버·브라우저 모두 한국 시간대로 고정했다. 공용 `CommentNode` 이전을 반영하지 못한 업적 표시
  계약 테스트도 갱신했다. lint/typecheck/단위 106개/Nuxt 28개/build 통과.
  다음은 제품 소유자의 localhost 브라우저 재확인(고급 홈 첫 로드·새로고침, 게시글 상세 조회수)이다.

- 다층 댓글·답글(2026-09-25): Reddit식 임의 깊이 스레드를 도입했다. GOAPI `e7aa0b0`은
  `comment.parent_uid`·`depth`·인덱스를 추가하고 install이 2단계 기존 데이터를 백필한다. `reply_uid`는
  스레드 루트 uid로 유지되고 `/comment/reply` 본문이 그대로라 구 iOS/Android 앱은 무변경 동작
  (깊은 답글은 기존 2단계 평면 표시로 폴백). 삭제 판정은 직계 자식 기준. 실제 MySQL로 백필 이행·
  다층 쓰기/읽기·삭제 통합테스트와 전체 test/vet, 공식 Ubuntu 22 빌드(24.04 실행 확인)를 통과했다.
  웹은 `buildCommentTree`(구 GOAPI 폴백 포함)와 공용 재귀 `CommentNode`(답글 N개 접기, 6단위 이후
  평면화, “OO님께 답글” 표시)로 4개 스킨 ViewCommentList를 통합했고 lint/typecheck/105 단위·26 nuxt
  테스트/build를 통과했다. 남은 것: 운영 반영 후 브라우저 QA(깊은 답글 작성·접기·삭제, 앱 좋아요/댓글 확인).

- 리액션 10종 확장(2026-09-25): Reddit 참조로 웃겨요(laugh)·축하해요(celebrate)·멋져요(fire)·
  응원해요(support)·슬퍼요(sad)·주목해요(eyes) 여섯 종류를 추가했다. GOAPI `74123ec`은 코드 5–10·
  DTO 필드·집계 SQL을 확장하고 전체 test/vet, 실제 MySQL 상태 전이·읽기·install 통합 테스트를
  통과했다. 레거시 like 엔드포인트와 확장 전 응답을 읽는 기존 iOS/Android 좋아요는 영향 없음을
  확인했다. 웹은 types·선택기(5열)·요약·계약 문서를 갱신하고 lint/typecheck/125 단위·26 nuxt
  테스트를 통과했다. 스키마·이행 변경은 없다. 남은 것: 공식 Ubuntu 22 빌드 확인, 웹 build,
  운영 반영 후 브라우저 QA.

- 게시글·댓글 리액션 운영 복구(2026-09-24): GOAPI 공지 목록 SQL의 초과 인자와 상세 SQL의
  잘못된 인자 순서가 게시글 조회를 막았다. GOAPI `7314c64`에서 수정하고 실제 MariaDB의
  목록·공지·상세·댓글 조회, 전체 Go test/vet, 공식 Ubuntu 22 빌드와 Ubuntu 22/24·CPU 호환 검증을
  통과했다. 새 바이너리와 libvips는 형제 GOAPI의 `dist/nubo-runtime`에 있다. 웹은 모든 스킨이
  공유하는 리액션 선택기를 아이콘·툴팁으로 바꾸고 상세 실패 후 잘못된 댓글 요청을 중단했다.
  비로그인 상태에서 아이콘 클릭 즉시 로그인으로 이동하던 동작을 고쳐 메뉴는 먼저 열리고
  리액션 선택 시 로그인으로 이동하게 했다. 선택기의 인증 상태별 회귀 테스트와 웹
  lint/typecheck/124 테스트/build를 통과했다. 다음은 수정한 웹을 운영에 반영하고 비로그인·
  로그인 리액션 및 목록·상세·댓글을 화면 QA하는 것이다. 현 `deploy/release-sources.json`은
  v1.3.2의 구 GOAPI를 가리키므로 이번 배포에 `nubo download`를 사용하지 않는다.

- NUBO 공용 Tiptap 문단 정렬(2026-09-24): 게시글 문단·제목과 모든 기본/고급 스킨 댓글의
  작성·수정·상세 표시 코드를 반영했다. 저장 후 실제 브라우저 표시와 Firefox 양쪽 정렬의 제품 소유자
  QA가 남아 있다.

- Sensta Node OOM(2026-09-11): `NODE_ENV` 누락으로 `vee-validate` 개발용 전역 폼 목록이 SSR 화면을
  붙잡는 누수를 재현했다. `63eb96b`와 운영 `.env`를 배포하고 `npm start`로 production 실행을 확인했다.
  이후 수일간 메모리 추이를 관찰한다. 근거·재현·백업은 `docs/SSR_MEMORY.md`에 기록했다.

- Sensta iOS 심사 대응(2026-09-13): Guideline 2.3.6 Accurate Metadata는 앱 내 제어 기능 오기였다.
  App Store Connect에서 ‘유해 콘텐츠 차단(Parental Controls)’만 예→아니요로 수정했다. ‘나이 확인’은
  이미 아니요였으며 두 값의 저장 결과를 설문 재진입으로 확인했다. 일반 신고·사용자 차단은 보호자가
  자녀 사용을 관리하는 기능에 해당하지 않는다. 대한민국 15+와 기존 빌드 `1.0 (2)`·승인 후 자동 출시를
  유지하고 23:51 KST 심사 업데이트·재제출을 완료해 **심사 대기 중**을 확인했다. 별도 회신은 보내지
  않았고 새 바이너리·서버 변경은 없다. 다음 작업은 Apple 심사 결과 확인이다.

- Sensta iOS 이전 심사 대응(2026-09-12): Apple Guideline 2.1 설명은 Review Notes에 저장했다. 첫 촬영의
  계정 삭제 실패는 MySQL 오류 1093으로, GOAPI `ed55c9b`에서 수정하고 실제 MySQL 회귀·전체 test·vet와
  공식 Ubuntu runtime 검증을 통과했다. 운영 파일 해시가 수정판과 일치하며 23:11:12 KST 삭제 요청과
  새 영상 13:46의 삭제 완료 화면을 대조했다. 근거는 `docs/ACCOUNT_DELETION_MYSQL.md`에 기록했다.
  새 영상의 필수 흐름을 확인하고 193 MB H.264 압축본을 준비했다. 23:30 KST 영상·영문 회신 전송과
  Review Notes 갱신, 23:31 KST 재제출을 완료했다. 이후 심사 결과와 최신 상태는 위 9월 13일 기록을 따른다.
  iOS 바이너리·API·DB schema 변경 없이 빌드 2와 승인 후 자동 출시 설정을 유지한다.

- 영구 업적 기반은 세 저장소 `main`에 반영했고 운영에서 관리자 수동 수여와 Sensta Android의 1회 축하·
  프로필 반영까지 확인했다. Sensta 2.1.5(`versionCode 28`)의 Google Play 업데이트도 완료했으며,
  Android 업로드 응답 제한과 iOS 대비 핵심 기능 누락을 교정한 2.1.7(`versionCode 30`)도 준비했다.
  남은 목표는 교정판 실기기 통합 QA와 배포판·웹·Android 최종 표시 점검이다.
- Sensta iOS는 공개 사진 피드를 화면 전체 세로 페이징과 워드마크·정보 오버레이로 완성하고, 게시글
  상세에는 고화질 다운샘플링·캐시·예열과 연속 추적 가로 페이징을 적용했다. 제품 소유자가 실기기
  감상 성능·디자인을 승인했고, 페이지 추가 로딩·전체 화면 확대 감상·본문 아래 댓글·최근 사진 탐색과 다중 검색까지
  구현했다. EXIF 요약과 AI 설명은 라이트/다크 테마를 따르는 하나의 음영 패널로 정리했다.
  AI 설명·제목·본문·닉네임·해시태그 검색과 최근 태그는 기존 Android용 API를 재사용한다.
  제품 소유자가 탐색의 디자인과 실기기 동작을 승인했다. 이어 공개 프로필·최근 작품 그리드를 추가했고
  사진가 업적과 작품·사진·좋아요 공개 통계를 iOS `34a86f7`에 추가했다. 단위 48개·UI 10개와 Debug/Release
  빌드를 통과하고 iPhone에 설치했다. GOAPI `934d836`의 새 공개 통계 endpoint는
  운영 반영을 2026-09-05 완료했으며, 기존 Android 본인 스튜디오 계약은 유지한다. Go 전체 테스트·vet를 통과했다.

- Sensta iOS `82e3b59`에 이메일 로그인·Keychain 세션 복원·401 토큰 갱신·로그아웃과 내 공개 프로필
  진입을 추가했다. 기존 Android 인증 계약을 재사용하며 GOAPI 변경·서버 교체는 없다. 단위 64개·UI
  11개와 Debug/Release 빌드를 통과하고 iPhone 17에 설치·실행했다. 제품 소유자가 앱 재실행 후
  세션 유지를 확인했다. `ca1361c`에서 계정·피드의 프로필 사진과 절반 높이·시스템 블러 시트를
  추가했고 단위 64개·관련 UI 2개, Debug/Release 빌드와 캡처를 확인해 iPhone에 설치·실행했다.
  iOS `a4a89b0`에서 인증 기반 게시글 좋아요·취소와 피드 수치 공유를 추가했다. 동시 refresh·로그아웃
  경합·응답 유실 재조회까지 단위 73개·UI 13개와 Debug/Release 빌드를 확인했고 iPhone에 설치·실행했다.
  로그인 아이콘은 `ea9bac2`의 고정 방향 `ipad.and.arrow.forward`다. 제품 소유자가 아이콘과 실제 좋아요
  동작을 확인했다. iOS `22b3689`에서 본문 아래 댓글 작성·답글, 초안 보존·중복 전송 방지·응답 유실
  확인과 피드 댓글 수 공유를 추가했다. 기존 `/comment/write`, `/comment/reply` 계약을 재사용하므로
  GOAPI 변경·교체는 없다. 단위 80개·UI 14개(기존 13개+신규 1개), Debug/Release와 캡처를 확인했고
  Swift `-O` 서명 앱을 iPhone 17에 설치·실행했다. 제품 소유자가 실제 댓글·답글 등록을 확인했다.
  iOS `9e20f53`에서 10자 이상일 때 입력 안내를 숨기고 인증 댓글 목록 기반 좋아요·취소를 추가했다.
  계정 변경·중복 탭·응답 유실을 처리하며 단위 84개·UI 14개와 Debug/Release·캡처를 확인했다.
  서명 앱은 iPhone 17에 설치했고 기기 잠금으로 자동 실행은 되지 않았다. iOS `f45185a`에서 본인 댓글의
  수정·삭제 메뉴, 2자 수정 규칙·Android 호환 이스케이프, 답글이 있는 원댓글의 자리 보존과 피드 댓글 수
  동기화를 추가했다. 단위 88개·UI 15개와 Debug/Release·캡처를 확인하고 Swift `-O` 서명 앱을 iPhone에
  설치·실행했다. 제품 소유자 확인 뒤 `2ec7224`에서 작게 눌리던 우상단 더 보기 메뉴를 없애고 좋아요 옆
  44pt 이상의 `수정`·`삭제` 버튼으로 옮겼다. 관련 UI·Debug/Release와 iPhone 설치·실행을 다시 확인했다.
  GOAPI·Android 변경이나 서버 교체는 없다.

- 1:1 메시지 공통 백엔드 GOAPI `f6250c1`의 운영 migration과 runtime 교체를 완료했다. Sensta iOS
  `2f756ce`, Android `6428f37`과 NUBO 웹은 이 계약으로 활성 대화의 12초 polling, 수신 메시지 읽음 처리,
  상대 프로필 이미지와 기본 아이콘, 마지막 발신 메시지의 읽음 표시, 해시태그 사진 탐색을 동일하게
  제공한다. 일일 이메일·WebSocket·사진 첨부는 범위에서 제외했다.

- Sensta iOS `3f24de9`에 GoogleSignIn-iOS 9.2.0 공식 인증 흐름과 48pt 버튼을 추가했다. iOS client ID는
  Git에서 제외한 configuration별 xcconfig로 주입하고, Android와 같은 Web server client ID를 audience로
  하는 ID token을 기존 `/auth/android/google` 계약에 보낸다. 전체 단위 91개와 관련 UI 3개,
  Debug/Release 및 서명된 iPhone 설치·실행을 확인했다. GOAPI `7210f65`는 경로·응답을 유지하면서
  Google 공개키 기반 공식 validator로 서명·만료·audience·이메일 인증을 검증한다. 전체 test·vet와 공식
  Ubuntu 22.04 Docker 빌드를 통과했고 교체용 바이너리 SHA-256은
  `c1653d19ccdce515f3eef5e647e80a9624f911556a35317443bdc2e81dc05788`이다. 제품 소유자가 개발·운영 OAuth
  client를 로컬 설정에 넣고 실제 iPhone Google 로그인을 확인했다. iOS `5b07f30`은 Form 행과 SDK
  버튼이 이중으로 보이던 화면을 공식 다색 G와 현지화 문구를 사용한 단일 캡슐 버튼으로 교체했다.
  라이트·다크·큰 글자 캡처, 전체 단위 91개·관련 UI 2개, Release build와 정적 분석을 통과하고 서명 앱을
  iPhone에 설치했다.

- Sensta iOS `dd47cf0`에 Apple 기본 로그인 버튼과 서버 nonce, 신규 로그인 및 기존 계정의 명시적
  Apple ID 연결 흐름을 추가했다. GOAPI `f37b088`은 Apple JWKS·RS256, issuer, bundle audience,
  만료·발급 시각·nonce·이메일 검증을 확인하고 provider subject를 별도 identity 테이블에 저장한다.
  같은 이메일만으로 계정을 병합하지 않으며 기존 사용자가 인증된 세션에서 직접 연결해야 한다. iOS
  단위 95개·핵심 UI 4개, Debug/Release·정적 분석·캡처를 통과했고 서명 앱을 iPhone에 설치·실행했다.
  GOAPI 전체 test·vet와 공식 Ubuntu 22.04·24.04 및 x86-64 Docker runtime 검증을 통과했다. 운영 반영에는
  `OAUTH_APPLE_CLIENT_IDS` 설정과 `./bin/goapi install` migration이 필요하며, 교체용 바이너리 SHA-256은
  `b84075a8f135fb86a310232da3719cd7768c48d0a3d3140bdd28b6db21668025`다.

- 첫 운영 Apple 인증에서 Face ID 뒤 로그인이 완료되지 않는 현상을 조사했다. 운영 nonce 발급, OAuth
  가입 허용 상태와 Debug 앱 entitlement는 정상이었다. 가장 가능성 높은 원인은 같은 이메일의 기존
  Google 계정이 있어 안전한 자동 병합 대신 명시적 Apple ID 연결을 요구한 경우이며, 기존 안내가 절반
  높이 시트 아래쪽에 있어 보이지 않았다. iOS `d015b48`은 Apple·Google 버튼을 같은 48pt 캡슐 형태로
  통일하고 Apple 오류를 버튼 바로 아래에 표시한다. 같은 이메일 계정, audience, nonce와 이메일 검증
  실패를 구분하되 토큰이나 내부 오류는 노출하지 않는다. 전체 단위 테스트 96개와 관련 UI 테스트 5개,
  Release build·Debug 정적 분석·서명 실기기 빌드 및 설치를 통과했다.
- GOAPI `28d5728`은 토큰을 기록하지 않고 Apple 검증 실패 원인을 서버 로그에 남기며 앱에는 allowlist로
  제한한 진단만 반환한다. 전체 test·vet와 Ubuntu 22.04·24.04 및 qemu64/max runtime build를 통과했다.
  새 `bin/goapi` SHA-256은 `969c67953912d28668110cec897fc80cc4b218c4619c37158a75baabcfe56d61`이다.
  기존 migration과 `OAUTH_APPLE_CLIENT_IDS`는 그대로 사용하므로 이번 runtime 교체에는 `install`을
  다시 실행할 필요가 없다.

- 제품 소유자가 Sensta iOS 이메일 회원가입의 메일 인증과 실제 계정 생성을 포함한 전체 흐름을
  실기기에서 확인했다. iOS `c412484`는 프로필 없는 피드 작성자의 기본 아바타와 목록 조회수를 숨기고,
  프로필 없는 로그인 계정은 흰색 선형 인물 아이콘으로 표시한다. 하단 정보 영역을 올린 뒤 중앙에
  58pt glass 업로드 버튼을 추가해 첫 피드의 전체 화면 감상을 유지했다.
- 같은 iOS 변경에서 Android와 같은 `/home/noti/load`·`/home/noti/checked` 계약을 사용하는 알림 목록,
  게시글 딥 링크, 전체 읽음과 미확인 종·빨간 점을 추가했다. 사진 업로드는 서버 editor config를 읽어
  최대 9장을 기존 `/editor/write` multipart 계약으로 보낸다. JPEG/HEIC 방향을 정규화하고 긴 변을
  4096px로 제한하며 GPS를 제거하고 임시 파일을 성공·실패·취소 때 정리한다. 전체 단위 105개, 신규
  피드·알림·업로드 UI 흐름, Debug 정적 분석과 Release 기기 빌드를 통과했고 서명 앱을 iPhone 17에
  설치·실행했다. 실사진 다중 업로드와 운영 알림은 제품 소유자 QA로 남겼다.
- GOAPI `f7729cf`는 `X-Nubo-Client: sensta-ios`도 Sensta 앱 업로드로 인식해 게시글 출처와 앱 업적을
  기록한다. API·DB 계약은 그대로이고 migration·환경 변수 변경은 없다. 전체 test·vet와 공식 Ubuntu
  22.04·24.04 및 qemu64/max runtime 검증을 통과했다. 교체용
  `goapi.git/dist/nubo-runtime/bin/goapi`의 SHA-256은
  `5a647b3094bdd3358a4724d0f17aad2bd7fab600b2650c777c0ee685c7cda38d`다.
- Sensta iOS `271227c`는 첫 피드 하단 작성자·제목·좋아요·댓글 묶음을 20pt 내려 중앙 업로드 버튼과
  자연스럽게 붙이고 등록일을 제거했다. 탐색 버튼은 상단에서 제목 행 우측으로 옮겨 제목과 수평 중심을
  맞췄으며, 상단에는 계정과 로그인 시 알림만 남긴다. 전체 단위 105개와 피드 배치·알림·업로드,
  카드 상세 진입, 탐색→검색 결과→상세 UI 흐름, Debug 정적 분석과 Release 기기 빌드를 통과했다.
  최종 화면을 시뮬레이터에서 확인하고 Release 앱을 실제 iPhone에 설치·실행했다. GOAPI 변경은 없다.
- Sensta iOS에 Android 8+와 같은 조리개·빛의 흐름 브랜드 mark와 `#2A211B` 배경을 사용하는 1024px
  `AppIcon`을 추가했다. iOS의 system mask를 위해 원본은 모서리를 둥글게 굽지 않은 불투명 정사각형으로
  유지했다. Debug·Release simulator와 Release device build, bundle icon metadata를 확인하고 자동 서명
  Debug 앱을 iPhone 17에 덮어 설치했다.
- Sensta Android 2.1.5(`versionCode 28`)는 전체 화면 피드 상단의 계정·알림, 하단 중앙 업로드·탐색을
  정리하고 사진 롱터치로 홈·잠금 배경화면을 적용한다. 전체 test·lint와 Debug·QA·Release APK, Release
  AAB build를 통과했고 Release APK v2 서명과 AAB 서명을 확인했다.
- Sensta iOS `09ae317`은 Android와 같은 인증된 `/board/my/studio` 계약으로 내 작품 스튜디오를 추가했다.
  JWT 본인의 공개·비공개 작품, 집계와 네 정렬·페이지 추가 로드를 표시하고, 비공개 상세는 인증 세션으로
  읽는다. 전체 단위 111개와 관련 UI 회귀 5개, Release simulator build·Debug 정적 분석을 통과했으며
  자동 서명 Debug 앱을 iPhone 17에 설치했다. GOAPI·Android·운영 서버 변경은 없다.
- 실기기 목록 피드백으로 iOS `afb2ae4`에서 1:1 미리보기·동일 라운딩과 독립 카드를 적용했지만, 실제
  비동기 사진은 외부 frame이 clip보다 늦어 원본 비율 방향으로 넘쳤다. 후속 실기기 캡처를 기준으로
  `a9dcbfd`에서 썸네일 내부 정사각형 frame을 먼저 확정한 뒤 채우기·clip·rounding하도록 수정했다.
  전체 단위 111개와 일반·큰 글자 스튜디오 UI 2개, Release build·정적 분석을 통과하고 최종 앱을
  iPhone 17에 다시 설치했다.

## Current decisions

- Sensta iOS는 `sirini/sensta-ios`에서 SwiftUI·Swift concurrency와 Apple 기본 프레임워크를 우선해
  개발한다. Android의 데이터·제품 동작은 유지하되 iOS 관례에 맞추고, beta Xcode는 현재 개발에만
  사용하며 제출 전 당시 허용되는 안정판 Xcode로 다시 검증한다.
- Apple 로그인 계정 키는 Apple의 provider subject로 고정한다. 서버 발급 nonce는 5분 안에 한 번만
  소비하고 원문 대신 digest를 저장한다. 이메일이 같아도 자동 병합하지 않고 기존 세션에서 Apple ID를
  다시 인증한 경우에만 연결한다.
- Sensta iOS 공개 피드는 로그아웃 상태에서 `GET /board/list`를 인증 헤더 없이 호출하고, 로그인 상태에서는
  Android와 같이 Bearer token을 보내 사용자별 차단 목록을 적용한다. 공개 열람 권한과 `cover` 미리보기
  경로 변환은 유지하며 API 기능은 fixture와 Swift 요청·decoding 회귀 테스트를 먼저 고정한다.
- Sensta iOS 게시글 상세도 익명 `GET /board/view` 계약을 사용한다. 사진별 EXIF·AI 설명, 본문·태그·
  첨부 정보와 시스템 공유를 네이티브 SwiftUI로 표시하고 원격 이미지 크기가 화면 폭을 넓히지 않도록
  Geometry 기반으로 제약한다.
- Sensta iOS는 사진 품질과 부드러운 감상을 우선한다. 2400px 미리보기는 유지하되 ImageIO가 원본과 표시
  영역 종횡비·화면 scale을 고려해 백그라운드 다운샘플링하고, 메모리·디스크 캐시와 인접 사진 예열로
  반복 다운로드·디코딩을 줄인다.
- 1:1 메시지는 채팅 앱 수준으로 확장하지 않는다. 활성 대화에서만 가볍게 polling하고, 일일 수신 이메일·
  WebSocket·사진 첨부는 넣지 않는다. 읽음 상태는 서버의 `readAt`을 사용하고 `#태그`는 기존 탐색 검색으로
  연결한다.
- 배지는 한 번 획득하면 유지되는 업적만 다룬다. 만료·구독·활성 상태는 넣지 않으며 관리자 표시는 기존
  `admin` 상태와 권한 응답을 계속 사용한다.
- 첫 내장 업적은 `first-post`, `first-comment`, `sensta-app` 세 개다. 프로필은 전체 업적을 받고,
  작성자 이름 옆에는 GOAPI가 `show_inline`으로 선별한 업적만 전달한다. 현재 인라인 표시는 사진 중심
  `nubo-advance-gallery`와 Sensta Android 피드·상세에 적용한다.
- 기존 글·댓글은 내장 업적별 최초 설치 시 한 번만 소급하고 완료 시점을 기록한다. 이후 작성 경로는
  사용자·배지 유니크 키에 `INSERT IGNORE`하여 매번 활동량을 세지 않는다.
- Sensta Android 출처 헤더는 앱 활동 업적용 공개 표식이며 보안 자격 증명이나 사용자 인증 수단으로
  취급하지 않는다. 실제 사진 첨부 저장이 성공한 게시글만 출처와 `sensta-app` 업적을 기록한다.
- `GET /board/my/studio`는 API contract v1을 유지하는 additive JWT endpoint다. 사용자 UID는 token에서만
  얻고 본인의 일반글·비밀글만 대상으로 DB aggregate와 page query를 실행한다.
- 기존 필터 및 `post_uid` 인덱스로 범위를 효율적으로 제한할 수 있어 studio용 DB migration은 추가하지
  않았다. 운영 데이터에서 병목이 확인될 때만 `EXPLAIN` 근거로 복합 인덱스를 검토한다.
- NUBO는 소스 checkout을 운영자가 직접 빌드·실행하는 Source Mode를 기본으로 한다. CLI는 Git, npm,
  Nuxt build, DB migration, tmux·PM2·systemd·Nginx lifecycle을 자동 실행하지 않는다.
- 공식 GOAPI는 형제 `goapi.git`의 exact commit을 descriptor에 고정하고 반드시 GOAPI의
  `./scripts/build-ubuntu22.sh`를 통해 만든다. runtime에는 Ubuntu 22.04 amd64 GOAPI와 libvips·license만
  포함한다.
- clone에 tracked bootstrap `./bin/nubo`를 포함한다. 첫 실행은 Linux amd64 CLI와 SHA-256을 검증해
  `.nubo/bin/nubo`에 설치하고, 실제 CLI는 checkout에 고정된 runtime만 내려받는다.
- runtime descriptor와 내부 manifest는 version, target, API contract, GOAPI commit, DB migration 필요
  여부를 함께 고정한다. 외부·내부 checksum과 안전한 압축 경로를 검증한 뒤 원자적으로 교체한다.
- CLI는 Bubble Tea v2·Lip Gloss v2를 사용한다. TTY에서는 배경색 적응형 warm-tone UI, CI·pipe에서는
  평문, 자동화에서는 JSON을 제공하고 취소·실패 시 기존 runtime을 보존한다.
- Market 패키지 좌표는 실제 `app/skins/<key>`와 대응하는 `skins/<key>` 복수형을 사용한다. 스킨 설치는
  소스와 영수증만 관리하며 빌드·재시작은 운영자에게 명확히 안내한다.
- 관리자 화면·README·Market의 현재 사용자 안내는 `./bin/nubo`만 사용한다. v1.2 `nuboctl` 자료는
  과거 릴리스 보존 범위이며, Market의 기존 `/nuboctl` URL만 새 `/nubo` 페이지로 영구 리다이렉트한다.
- 운영 Market의 실행 파일·설정·패키지 데이터는 nubohub.org의
  `/var/www/market/{bin,config,data}`에 모아 관리한다.
- 릴리스 build는 개발 PC 상태와 분리하기 위해 GitHub-hosted Ubuntu 22.04를 기본으로 한다. `v1.3.1`
  공개 asset도 hosted runner에서 만들었으며 WSL2 PC는 사용하지 않았다. self-hosted runner는 명시적으로
  전환할 때만 사용하는 선택 사항이다.
- TSBOARD 1.3.0은 NUBO 1.3.0 Linux amd64 릴리스의 GOAPI 1.3.0·libvips 8.18.3 조합을 descriptor에
  고정하고, `npm run runtime:download`로 `bin/goapi`, `lib`, `licenses/sharp-libvips`에 준비한다.

## Open findings

- 수동 수여 취소와 별도 감사 이력 화면은 이번 최소 범위에서 제외한다. 사용자별 유니크 원장과
  `grant_source`·`granted_by`는 유지하며, 운영에서 정정 요구가 확인될 때 감사 로그를 먼저 추가한다.
- Market 제작자 device-code token 발급·폐기와 제출 심사 API의 최종 계약은 인증 CLI 작업 전에
  `/Users/sirini/github/nubohub-market.git`과 함께 다시 고정해야 한다.

## Recent completion

- 이미지 설명 모델 전환(2026-09-25): GOAPI `672e9eb` 기본값과 웹 예시 설정·소급 처리 스크립트를
  `gpt-6-luna`로 갱신하고 소급 처리 비용 추정을 공식 입력 $0.10/출력 $0.50(100만 토큰당)으로
  조정했다. 기존 Chat Completions 이미지 입력 `detail=low`, `reasoning_effort=none`, 출력 상한
  220토큰을 유지하고 `temperature`는 보내지 않는다. OpenAI 공식 모델·마이그레이션 문서에서
  호환성을 확인했고 GOAPI 전체 test/vet, 소급 처리 테스트 7개를 통과했다. 로컬 비공개 `.env`의
  명시적 모델명도 갱신했으며 기능 opt-in은 false로 유지했다. 실제 API 호출·운영 설정 반영은
  아직 하지 않았다.

- 고급 블로그 본문 간격(2026-09-12): `nubo-advance-blog`의 문단별 `1.4em` 여백을 제거하고
  기본 블로그와 같은 `leading-8`(32px), 공통 인용문 상하 여백(16px)을 사용한다. 고급 스킨의 글자
  크기와 나머지 디자인은 유지한다. 전체 111개 테스트, lint(기존 경고 50개·오류 0), typecheck와
  production build를 통과했다. GOAPI 본문 HTML 계약 변경은 없으며 제품 소유자의 최종 표시 확인이 남았다.

- NUBO [v1.3.2](https://github.com/sirini/nubo/releases/tag/v1.3.2)를 2026-09-12 KST에 Latest로 게시했다.
  NUBO `6cbd3ec`·GOAPI `367e8fb`를 고정하고 업적·OAuth·메시지 schema migration과 production 실행
  안내를 릴리스 노트에 포함했다. 웹 111개 테스트, lint(기존 경고 50개·오류 0), typecheck·build,
  SSR 1,000회, API contract v1, CLI·GOAPI 전체 test·vet와 공식 Ubuntu 22.04·24.04 runtime 검사를
  통과했다. 사전 검증 `34610690006`·태그 게시 `34612386826` 모두 성공했으며 공개 asset 4개의
  SHA-256, runtime 내부 11개 파일과 manifest, 릴리스 노트 일치를 확인했다. 공개 파일은 사전 검증판과 동일하다.

- 고급 스킨 이미지·오류 화면(2026-09-11): 고급 홈·갤러리·블로그 목록은 기존 큰 WebP를 첫 요청부터
  사용하고 홈의 첫 사진과 갤러리 앞쪽 사진을 우선 로드한다. 오류 화면에서도 기본 색상이 로드되도록
  웜톤 토큰을 공통 CSS로 옮기고 레이아웃의 `theme.css`는 사용자 재정의 지점으로 유지했다.
  `nubo-basic-error`는 라이트·다크 카드, 상태별 안내와 오류를 해제하는 홈 복귀 버튼으로 정리했다.
  GOAPI가 기존에 만드는 `t*.webp`·`f*.webp` 계약을 재사용하므로 API·DB·이미지 재생성 변경은 없다.
  전체 111개 테스트, lint(기존 경고 50개·오류 0개), typecheck·production build와 브라우저의
  라이트·다크·390px 모바일 오류 화면·홈 복귀·2048px 이미지 직접 요청을 확인했다.
  NUBO `b4f0d18`과 센스타 전용 홈의 운영 `internal` 변경 `8ffebc2`를 별도 디렉터리에서 빌드해
  sensta.me에 반영했다. 첫 화면의 사진 16장 모두 큰 WebP 경로를 사용하고 첫 사진은 실제
  2048×2731·eager 로딩임을 확인했다. 외부 라이트·다크 오류 화면의 HTTP 404와 홈 복귀,
  내부 readiness HTTP 200도 확인했다. 이전 빌드는 `/var/backups/sensta-skins-20260911/output-before`에
  보관했다. GOAPI 프로세스와 DB는 그대로이며 제품 소유자의 최종 시각 QA만 남았다.

- 2026-09-07 운영 로그에서 Android 사진 글쓰기 요청이 Nginx HTTP 499로 먼저 종료된 뒤에도 같은
  게시물의 GOAPI AI 사진 설명 생성이 완료된 사실을 확인했다. 서버는 게시물·첨부를 저장했지만 Android의
  OkHttp 기본 10초 읽기 제한이 응답 전에 끝나 앱만 실패로 판단했다. Sensta Android `c2bf346`은
  iOS와 같은 120초 읽기·쓰기 제한을 `/editor/write` POST에만 적용하고 일반 API 제한은 유지한다.
  전용 회귀 테스트와 전체 test·lint, Debug·QA·Release APK 및 Release AAB build, v2·AAB 서명을 통과했다.
  이 교정만 담았던 1차 2.1.7(`versionCode 30`) AAB SHA-256은
  `d5ed92213008256b3a28f3e90fe5381c2c4b56bc80bb0fba2746992ecbf02e19`이며 GOAPI·웹·운영 runtime 변경은 없다.

- Sensta Android `05073be`는 기존 공통 계약을 사용해 비밀번호 재설정, 가입 상태·초대 코드, 서버
  로그아웃, 최근 1:1 메시지 목록, 사진가 공개 작품·사진·좋아요 통계와 업로드·게시글 수정 태그 추천을
  추가했다. 업로드는 access token 갱신·저장을 기다린 뒤 시작하고 `editor/config`의 게시판·분류를
  사용해 고정 UID 의존성을 제거했다. 새 메시지 push는 현재 대화 여부와 관계없이 메시지 목록을
  갱신한다. 전체 Gradle test·lint와 Debug·QA·축소 Release APK/AAB 빌드, APK v2 및 AAB 서명을
  통과했다. 최종 2.1.7 AAB SHA-256은
  `bcf7fd94a4adbae13156bac993facc8a0c508d249e9774968cf2150a91476f09`이다. GOAPI·NUBO runtime과
  Sensta iOS 코드는 변경하지 않았다.

- 2026-09-06 Sensta iOS App Store 심사를 위해 공개 `/support` 페이지를 추가했다. 운영 설정의 관리자
  이메일로 바로 문의할 수 있고 민감한 인증 정보 전송 금지, 재현 정보, 신고·차단, 계정 삭제와 개인정보
  안내를 한곳에 연결한다. 기본 상단 메뉴에도 고객 지원 진입점을 추가했다. 개인정보 처리방침은 웹과
  SENSTA 모바일 앱의 계정·프로필·이용자 콘텐츠·기기 이용 정보, GPS 제거와 광고 추적 미사용,
  Apple·Google·Firebase·Resend 및 선택적 OpenAI 처리를 명시하도록 보강했다. 지원 페이지 계약 테스트
  3개를 포함한 전체 109개 테스트, typecheck, lint(기존 warning 50개), production build를 통과했다.
  소스 배포 뒤 `https://sensta.me/support`의 외부 HTTP 200과 실제 이메일 링크 확인이 남아 있다.

- 2026-09-06 NUBO 웹의 기본·고급 프로필 대화에 공통 하단 자동 스크롤을 적용했다. 페이지 전체의 첫
  ScrollArea를 찾던 기본 스킨 구현을 제거하고 각 대화 컴포넌트 내부 viewport만 사용한다. 최초 진입은
  즉시, 내가 보내거나 12초 polling으로 받은 새 메시지는 마지막 UID 변경 뒤 부드럽게 하단으로 이동하며
  읽음 시각만 바뀐 경우에는 사용자 위치를 흔들지 않는다. 활성 대화·브라우저 visibility에 한정한 기존
  polling과 GOAPI 계약은 그대로 유지한다. 전체 테스트 106개, typecheck, lint(기존 warning 50개),
  production build를 통과했으며 GOAPI 변경은 없다.

- 2026-09-06 NUBO 웹의 기본·고급 프로필 대화를 GOAPI `f6250c1` 계약에 맞췄다. 기본 프로필에서는 대화
  영역이 보이는 동안, 고급 프로필에서는 대화 탭을 실제로 선택한 동안에만 브라우저 visibility와 함께
  12초 polling을 실행한다. 마지막 수신 메시지를 `PATCH /chat/read`로 확인하고 마지막 발신 메시지 한
  건에 `전송됨`·`읽음`을 표시한다. 상대 프로필은 등록 이미지를 쓰고 미등록·로드 실패 시 기본 아이콘을
  보이며, 메시지의 Unicode 해시태그는 안전한 Vue 노드로 `/search/tag/...` 탐색에 연결한다. 전체
  테스트 103개, typecheck, lint(기존 warning 50개), production build를 통과했다.

- 2026-09-06 GOAPI `f6250c1`에 additive `readAt` 대화 이력과 수신자 전용 `PATCH /chat/read`를 추가했다.
  읽음 갱신은 JWT 수신자·상대 발신자·마지막 표시 UID로 제한하고 차단 관계를 유지한다. `chat.message`를
  handler와 같은 2,000자로 맞추고 `read_at`·복합 인덱스를 반복 실행 가능한 migration으로 준비했다.
  전체 test·vet와 내부 race test, 공식 Ubuntu 22.04·24.04 및 qemu64/max 이미지 변환 검증을 통과했다.
  교체용 `goapi.git/dist/nubo-runtime/bin/goapi` SHA-256은
  `46c66c9f5b46c737642cc8f99fc839f5c22ab41dc21ed2ac9494a1f4d6790eb5`, 업로드용 tar.gz SHA-256은
  `8e6926bbc0421a1c63550195f5c54546f5b1b3aabeee552701e4a919848b2b94`다. 배포 전 DB backup과
  `NUBO_ENV_FILE="$PWD/.env" ./bin/goapi install` 1회가 필요하며 이후 실행에는 `install`을 붙이지 않는다.
  수신 메시지 일일 이메일은 구현하지 않았다.

- 2026-09-06 NUBO 웹 알림 드로어에 좋아요·댓글·답글·1:1 메시지별 설명과 이동 동작을 연결했다.
  알림 클릭은 단건 읽음 처리와 게시글/댓글 또는 상대방 대화 화면 이동을 함께 수행하고, 전체 읽음·
  미확인 개수·드로어 재오픈 갱신·실패 시 낙관 상태 복구를 제공한다. 고급 프로필은 메시지 알림에서
  대화 탭을 바로 열며 모든 내장 게시글 스킨은 댓글 영역 딥 링크를 지원한다. 기존 GOAPI의 JWT 단건/전체
  읽음 계약과 알림 DTO로 충분해 GOAPI 변경·바이너리 교체는 없다. 알림 회귀 11개를 포함한 전체 98개
  테스트, typecheck, lint(기존 warning 50개), production build를 통과했다.

- 2026-09-05 M4 Pro Mac mini에 Homebrew Colima·Buildx와 VZ/Rosetta Linux VM(CPU 6개, RAM 8GiB,
  디스크 최대 60GiB)을 준비했다. GOAPI 공식 스크립트가 Ubuntu 22.04·24.04 이미지 테스트와
  QEMU `qemu64`·`max` 검증을 통과했고, 생성된 바이너리는 같은 날 Sensta 서버 빌드와 SHA-256이
  일치했다. `goapi.git/dist/nubo-runtime/`과 검증된 업로드용 tar.gz·체크섬을 만들었다.
  캐시는 보존하고 Colima는 중지했다. 다음 빌드는 `colima start` 후 공식 스크립트를 실행한다.

- 2026-09-05 Sensta Ubuntu 22.04 VM에서 Docker Buildx를 설치하고 공식 스크립트로 GOAPI를 빌드·배포했다.
  GOAPI `1cf4b1d`는 x86-64-v2 미지원 빌드 호스트에서도 호환판 선택을 허용하고 QEMU `qemu64`·`max`로
  두 변형의 자동 선택과 JPEG→WebP 변환을 검증한다. Ubuntu 22.04·24.04 이미지 테스트와 외부
  health·ready, Nuxt HTTP 200을 확인했다. 이전 runtime은 `/var/backups/sensta-goapi-20260905-170051`에
  보관했고, 전용 Docker 빌드 캐시를 제거해 서버 여유 공간을 약 21GiB로 복구했다.

- Sensta iOS 공개 피드를 Android의 대표 화면처럼 사진 한 장이 노치·홈 인디케이터 영역까지 채우는
  세로 paging으로 바꿨다. 좌상단 `SENSTA` 워드마크는 Android의 Oleo Script Bold 원본 glyph·18pt 크기·
  60% 투명도를 그대로 옮긴 벡터로 통일했고, 하단 그라데이션 위 작성자·제목·통계를 배치했다. 상세
  진입 시에는 iOS 내비게이션 바가 복원되도록 분리했다.
- Sensta iOS의 기본 `AsyncImage`를 ImageIO 기반 표시 크기 다운샘플링, 96MiB 디코딩 메모리 캐시와
  512MiB 응답 디스크 캐시, 동일 요청 병합·취소 기능을 가진 사진 파이프라인으로 교체했다. 피드 다음
  사진과 상세 앞·뒤 사진을 예열하고 상세 `TabView`를 손가락 위치를 연속 추적하는 가로 ScrollView
  paging으로 바꿨다. 가로 사진을 세로 프레임에 채워도 필요한 픽셀을 보존하도록 종횡비를 계산한다.
- Sensta iOS에 `GET /board/view` 응답 fixture와 익명 요청·decoding·오류 envelope·상태 테스트를 추가하고
  피드 카드에서 게시글 상세로 이동하도록 연결했다. 여러 사진 넘김, EXIF·AI 설명, 본문·태그·첨부 정보·
  통계·공유를 제공하며 목록과 상세의 좌우 폭을 UI test로 고정했다. unit 14개·UI 3개, Release build와
  정적 분석을 통과하고 실제 iPhone에 새 Debug 앱을 설치·실행했다.
- Sensta iOS 첫 공개 피드에 GOAPI 목록 DTO·fixture, 익명 요청·오류 envelope·상태 회귀 테스트와
  로딩·빈 상태·오류·재시도·당겨서 새로고침 UI를 추가했다. 운영 사진으로 라이트·다크·큰 글자 화면,
  Debug test build·Release build·정적 분석, unit 9개·UI 1개를 통과하고 실제 iPhone 설치·실행을 확인했다.
- Sensta iOS의 Xcode에 Team `WKPCU58CWL`을 연결하고 iPhone 17에서 개발자 모드를 활성화했다. 자동
  서명으로 기기를 계정에 등록하고 Apple Development 인증서와 `me.sensta.ios.debug` provisioning
  profile을 생성했으며, 실제 기기 빌드·설치·실행과 실행 중 프로세스를 확인했다.
- Sensta iOS에 iOS 17 이상·iPhone 전용 SwiftUI app, unit/UI test target과 shared scheme을 만들었다.
  Debug `me.sensta.ios.debug`·Release `me.sensta.ios`, Team `WKPCU58CWL` 자동 서명, 운영
  `https://sensta.me/goapi/` xcconfig와 Apple capability entitlements를 고정했다. Xcode 27의 Debug·
  Release 시뮬레이터 빌드와 unit 3개·UI 1개 테스트가 통과했다.
- Sensta iOS의 Apple Developer Team `WKPCU58CWL`, 2027-09-04 만료와 계약 동의를 확인했다. 레거시
  기기를 정리하고 운영 `me.sensta.ios`·개발 `me.sensta.ios.debug` App ID에 Associated Domains,
  Push Notifications와 Sign in with Apple을 활성화했다. App Store Connect에는 `SENSTA`(Apple ID
  `6808687447`)를 만들고 무료·대한민국 배포, 사진 및 비디오/소셜 네트워킹 카테고리, 수동 출시로
  설정했으며 미검증 Mac·Vision Pro 배포는 껐다. 개인 개발자 계정의 대한민국 연락처 및
  사업자등록번호 보유 여부 확인도 완료했다.
- Sensta iOS 공개 저장소를 만들고 Xcode 27.0·Swift 6.4·iOS 27 simulator 환경과 라이선스·초기 구성을
  확인했다. Apple Developer Program 재가입은 승인됐으며, GOAPI의 iOS 인증·푸시·HEIC·출처·UGC 선행
  작업과 Firebase/APNs/App Store 준비 체크리스트를 문서화했다. Team·코드서명과 앱 프로젝트는 아직
  준비하지 않았다.
- 세 저장소의 업적 작업을 GOAPI `5b17f51`, NUBO `4f2d01d`, Sensta Android `2024fa8`까지 `main`에
  반영했다. Sensta 2.1.3(`versionCode 26`)은 `작품·정보·업적` 3탭 프로필과 2열 진열장으로 정리했고,
  서명된 AAB의 SHA-256은 `34d73c001ae09f8e8043387eb21cd75944fa9f4484e0f6d0a194dbe9e777cf4d`다.
- 댓글 목록 API도 작성자 UID를 중복 제거해 인라인 업적을 한 번에 배치 조회한다.
  `nubo-advance-gallery`는 댓글 작성자 이름 옆에 서버가 `show_inline`으로 선별한 업적만 표시하며,
  별도 Sensta 전용 스킨이나 단계형·현재 상태 배지는 추가하지 않았다.
- GOAPI에 사용자별 미확인 업적 조회·확인 API와 `announced_at` 원장을 추가했다. 기존 획득·소급 업적은
  migration 시 확인 완료로 처리해 새 기능 배포 직후 과거 업적 알림이 몰리지 않는다. NUBO는 글·댓글
  작성 및 화면 이동 뒤 새 업적을 확인하고, 접근성 동작 축소를 존중하는 순차 축하 연출과 프로필 이동을
  제공한다. Sensta Android에도 같은 확인 계약, 전역 축하 다이얼로그, 본인·다른 사용자 프로필 전체
  업적 진열장을 연결했다.
- GOAPI에 관리자 전용 업적 정의 조회·생성·수정과 사용자별 조회·멱등 수여 API를 추가했다. 내장 자동
  업적은 수정 불가이고 사용자 정의 업적은 안전한 공용 아이콘 카탈로그만 사용한다. NUBO 기본 관리자
  스킨에는 업적 배지 메뉴와 사용자 수정 화면의 2단계 수여 UI를 연결했다.
- GOAPI에 일반화된 업적 정의·사용자 획득 원장·게시글 출처 테이블과 첫 글·첫 댓글 소급 및 실시간 수여,
  프로필 전체/작성자 인라인 조회를 추가해 `1302514`로 main에 push했다. NUBO에는 공용 배지 아이콘·
  툴팁·프로필 진열장과 advance gallery 연결을 추가했다. Sensta Android는 앱·버전 출처 헤더, DTO와
  피드·상세 작성자 배지를 `51792ff`로 main에 push했다.
- 기본 관리자 스킨의 스킨 관리·runtime 경고와 NUBO/Market README를 새 CLI 및 Source Mode 계약으로
  갱신했다. Market 카탈로그·상세·CLI 안내를 `/nubo`와 `./bin/nubo ... skins/<key>`로 전환하고,
  관리 스킨은 `0.1.3`·최소 NUBO `1.3.1`로 올렸다. Market 변경은 `fa37809`로 main에 push했다.
- Sensta 전용 Newsta를 private `sirini/newsta` 저장소로 이관하고 운영 checkout을 `a79a2a7`에 맞췄다.
  활성·만료·비활성 후보와 최근 실행을 보여주는 `status`, heuristic `filtered` 상태, 오류 후에도 지속되는
  60분 daemon과 `scripts/newsta-tmux` 관리 도구를 추가했다. 운영 `.env`·SQLite는 보존했으며 systemd
  service/timer 정의는 rollback용 state 백업으로 옮기고 `newsta` tmux 세션만 실행한다.
- `nubo-advance-profile` 0.1.0을 추가했다. 공개 프로필·최근 활동·프로필 관리·신고·차단·대화를 유지하면서
  본인에게만 게시판별 작품·사진·조회·좋아요·댓글 누계와 정렬·paging 작품 목록을 보여준다. Sensta에서는
  `photo`를 우선 선택하지만 다른 NUBO 배포에서는 실제 메뉴의 첫 게시판으로 fallback한다.
- 게시글 상세의 공통 좋아요 상태가 성공 직후 숫자까지 반영되도록 고쳤다. 모든 기본·advance 상세 스킨에
  함께 적용되며 게시글·댓글 모두 진행 중 중복 요청과 음수 count를 방지한다.
- Sensta Android용 `GET /board/my/studio`를 GOAPI `cb485a4`로 main에 push했다. JWT UID 격리, 본인 비밀글
  포함, 삭제글·공지 제외, 실제 첨부 이미지와 liked/댓글 상태 집계, 네 정렬·paging·공개 cover 제한을
  구현했고 NUBO에 동일 경로 proxy와 TypeScript 계약을 추가했다. 기존 release provenance는 변경하지 않았다.
- nubohub.org에서 중복 `/swapfile`, 사용하지 않는 v1.2 `.nubo` cache와 오래된 journal을 안전하게
  정리해 루트 사용률을 88%에서 56%로 낮췄다. 활성 LVM swap은 보존하고 journal 상한은 512MiB로 뒀다.
- 운영 Market을 `/var/www/market`으로 이전하고 systemd·Nginx·내부 및 외부 readiness, package 39개
  파일의 상대 경로별 hash 일치를 확인했다.
- annotated tag `v1.3.1`을 NUBO `afb6ff2`에 붙이고
  [GitHub Release](https://github.com/sirini/nubo/releases/tag/v1.3.1)를 게시했다. runtime은 작품 스튜디오를
  포함한 GOAPI `cb485a4fab5dd87b0b5f7a847d82c0700f8a18e0`, API contract v1, libvips 8.18.3을 고정하며
  DB migration은 요구하지 않는다.
- 새 `./bin/nubo` foundation과 runtime release pipeline을 NUBO `e6e3255`로 main에 push했다. offline
  WSL2 runner에 queued된 첫 검증은 취소하고 저장소 runner 변수를 hosted Ubuntu 22.04로 전환했다.
- checksum 검증, Linux amd64 ELF·실행 버전 확인, 원자적 교체와 실패 시 보존을 갖춘 CLI self-update를
  NUBO `5bca081`로 main에 push했다. `update`는 소스·runtime·DB·서비스를 변경하지 않는다.
- Market 저장소와 운영 API를 대조해 v1 read-only 계약을 고정하고 `search [query]`와
  `info skins/<key>`를 구현했다. package namespace, pagination, 응답 크기·identity 검증과 현재 NUBO
  버전 호환성, 평문·JSON 출력을 포함하며 NUBO `ee589cd`로 main에 push했다.
- `install skins/<key>`에 cache SHA-256, 안전한 archive·manifest·asset 검증, 기존 nubo-market 호환
  파일별 영수증, unmanaged·로컬/동시 변경 감지와 원자적 상위 버전 교체를 구현했다.
- `validate|pack skins/<key>`에 실제 Market manifest·asset·경로·크기 계약, 설치 영수증 제외, source
  동시 변경 감지와 고정 metadata 기반의 재현 가능한 원자적 package 생성을 구현했다.
- advance gallery·blog와 basic blog에 작성자 또는 게시판 권한 관리자가 볼 수 있는 공통 게시글 삭제
  버튼·확인창을 연결했다. basic blog 수정도 관리자에게 허용했으며, basic board·gallery·trade의 기존
  관리 메뉴까지 포함해 여섯 게시판형 스킨의 노출과 API 연결을 회귀 테스트로 고정했다.
- TSBOARD에 공식 runtime의 외부·내부 checksum, manifest, Linux amd64 ELF와 안전한 archive 경로를
  검증하는 `runtime:download`를 추가해 `3ecfe14`로 main에 push했다. 영수증 기반 원자적 설치·업데이트와
  `goapi-runtime` 보존, NUBO와 같은 `bin/goapi`·`lib` 구조를 제공한다.
- storage root 이전 뒤에도 DB의 과거 절대 경로에 의존하지 않도록 Market의 package download·preview
  경로를 불변 identity에서 재계산하고 `99aad10`으로 Market main에 push했다.
- Market `99aad10`을 공식 Ubuntu 22.04 컨테이너로 빌드해 운영 배포했다. 이전 바이너리는
  `/var/www/market/bin/nubohub-market.pre-99aad10`에 보존했고 service readiness와 외부 package·preview를
  확인했다.
- Sensta iOS `2d3e608`에서 기존 GOAPI의 가입 정책·이메일 가입·6자리 인증 계약을 네이티브 Form으로
  연결했다. 운영 가입 정책은 `verified_email`이며 메일 발송 가능 상태다. iOS 공개 SDK에는 타사 앱이
  시스템 배경화면을 직접 지정하는 API가 없어 첫 피드 롱터치 배경화면 지정은 구현하지 않았다. GOAPI·
  Android·NUBO runtime 변경과 서버 재시작은 필요 없다.
- 후속 실기기 QA에서 이메일 로그인 버튼과 회원가입 행의 구분선이 어색하게 보이는 문제를 발견해
  Sensta iOS `d2c01c3`에서 입력 행·로그인 동작·회원가입 이동을 분리했다. 로그인은 48pt 파란 캡슐,
  회원가입은 독립된 표준 이동 행으로 표시한다.

## Verification

- Tiptap 정렬: 전체 테스트 115개, lint(기존 경고 50개·오류 0), Vue typecheck와 production build를
  통과했다. 저장 HTML → DOMPurify 출력 → 재편집의 정렬 유지, 제목·이미지·표·코드 블록 보존과
  댓글의 네 정렬을 검증했다. GOAPI 댓글 저장·조회는 기존 HTML 문자열 계약을 그대로 사용한다.
  로컬 Homebrew `simdutf` 경로 오류로 마지막 typecheck/build는 기존 라이브러리 경로를 명시해 실행했다.

- Node OOM 교정: 전체 111개 테스트, typecheck, production build, lint(기존 경고 50개·오류 0개)를
  통과했다. 새 SSR 검사에서 로그인 100회 예열 후 1,000회 추가 요청 동안 GC 후 힙이 약 37~40MiB로
  유지됐다. `npm start`와 운영 안내에 production 환경을 명시하고 DOMPurify 콜백 누적도 제거했다.
  운영 Node 24.14.1에서도 새 빌드의 1,000회 검사가 36~38MiB로 통과했다. 기존 서비스를 유지한 별도
  빌드 뒤 교체·재시작했고 내부 health/readiness와 외부 홈·로그인·사진 상세 HTTP 200을 확인했다.
  production 설정을 뺀 대조 검사는 401.8MiB 누적을 감지해 의도대로 실패했다.

- Sensta iOS 다운샘플 크기·가로 사진 세로 fill 품질·메모리 캐시·동시 요청 병합 회귀를 포함한 unit
  18개와 화면 네 변을 채우는 피드·워드마크·상세 이동/폭 UI 3개, 총 21개 테스트가 통과했다. Release
  simulator build와 정적 분석, 실제 iPhone용 `-O` 최적화 Debug 자동 서명·설치·실행도 확인했다.
- Sensta iOS 운영 `GET /board/view` 응답을 Android·GOAPI 계약과 대조했고 상세 fixture·익명 요청·오류·
  상태 및 목록/상세 폭 회귀를 포함한 전체 17개 테스트, Release build와 정적 분석을 통과했다. 실제
  iPhone용 Debug 자동 서명, 설치와 실행도 확인했다.
- Sensta iOS 환경 점검 스크립트가 `/Applications/Xcode-beta.app`의 Xcode 27.0(`27A5252f`), Swift 6.4,
  iOS 27.0 SDK와 simulator runtime을 확인했고 shell syntax 및 Git whitespace 검사를 통과했다.
- 댓글 작성자 인라인 업적 배치·중복 제거 서비스 테스트와 NUBO 렌더링 계약 테스트를 추가했고,
  GOAPI 전체 test·vet 및 NUBO typecheck·lint를 통과했다.
- 미확인 업적 schema/repository 테스트와 GOAPI 전체 test·vet·Ubuntu 22.04 Docker build, NUBO 업적 계약
  테스트·typecheck·lint(오류 0, 기존 경고 50)·production build, Sensta Android 전체 Gradle test를
  통과했다. NUBO 전체 unit의 기존 Windows 전용 실패는 배포 스크립트의 symlink·CRLF 가정에 한정된다.
- 업적 schema/repository를 포함한 GOAPI `go test ./...`, `go vet ./...`와 공식 `build-ubuntu22.sh`의
  Ubuntu 22.04·24.04 및 x86-64 호환 검증을 통과했다. NUBO 관련 unit 15개, lint 오류 0건(기존 경고
  50), typecheck와 production build를 통과했고 Sensta Android 전체 Gradle test도 통과했다.
- 현재 CLI 안내 회귀 테스트를 포함한 NUBO 전체 79개 테스트, lint 오류 0건(기존 경고 50), typecheck,
  production build, release contract와 `tools/nubo` test·vet를 통과했다. 관리자 스킨 package도 새 CLI로
  검증했다. Market은 `go test ./...`, `go vet ./...`, 임시 MySQL 및 새 CLI 실제 설치 통합 smoke,
  Ubuntu 22.04 정적 Linux amd64 빌드를 통과했다.
- Newsta 전체 35개 테스트와 서버의 동일 테스트·offline doctor를 통과했다. private 저장소 전용 read-only
  deploy key, clean checkout, 첫 daemon cycle의 8개 feed 성공·오류 0·negative 후보 filtered 처리와 다음
  실행 대기, systemd unit not-found 및 tmux running 상태를 확인했다.
- advance profile의 JWT 자기 프로필 제한, 네 정렬, 공개 cover 유지, secret 표시와 기존 프로필 기능 보존
  계약 테스트 및 skin package 격리 테스트를 통과했다.
- 좋아요 상태 전이와 advance profile 계약을 포함한 frontend 전체 77개 테스트, lint 오류 0건(기존 경고
  50), typecheck, production build와 release contract를 통과했다.
- studio repository/service/handler/router 회귀 테스트와 GOAPI `go test ./...`, `go vet ./...`를 통과했다.
  공식 `build-ubuntu22.sh`는 Ubuntu 22.04·24.04 및 x86-64 runtime 검증을 통과했다. NUBO는 전체 72개
  테스트, lint 오류 0건(기존 경고 50), typecheck, production build, API contract v1 검증을 통과했다.
- 새 Go CLI는 descriptor·download·archive traversal·checksum·atomic rollback·dry-run·취소 보존 단위
  테스트와 `go test -race ./...`, `go vet ./...`를 통과했다.
- macOS에서 `CGO_ENABLED=0 GOOS=linux GOARCH=amd64` cross-build 결과가 정적 Linux amd64 ELF임을
  확인했다.
- 비게시 preflight Actions run `33297210116`과 tag publish run `33298138773`이 전체 NUBO 검증, GOAPI
  공식 Docker test·vet 및 `build-ubuntu22.sh`, Ubuntu 22.04·24.04 runtime smoke를 통과했다. 공개 CLI는
  8,683,682-byte 정적 Linux amd64 ELF이며 SHA-256은
  `c86a37d930080348791ef3eefecebc31b8d4b2db19946e9276e8702cd3782de0`, runtime archive는
  30,974,972 bytes이며 SHA-256은 `c91b0d7fa46bc98822f14e84b11327a934a6ac8e402e6ead9943e56057e2fc02`다.
  공개 자산을 다시 내려받아 외부·내부 checksum, `nubo 1.3.1`, GOAPI commit과 libvips 동적 링크를 확인했고
  preflight 자산과 byte-identical임을 확인했다.
- Market CLI 단위 테스트와 `go test -race ./...`, `go vet ./...`를 통과했고 운영
  `https://nubohub.org/market/v1` 응답에 대한 실제 조회도 확인했다.
- install 신규·업데이트·current·dry-run, checksum·traversal·예약 파일, unmanaged·수정·추가·누락·동시
  변경과 NUBO 비호환 거부 테스트가 race에서 통과했다. Market storage 이전 회귀 테스트와 MySQL 통합
  smoke도 통과했다.
- validate·pack의 unsafe source/output, deterministic checksum, 기존 파일 보존과 생성 package의 install
  계약 테스트를 통과했다. 실제 `nubo-advance-gallery@0.2.2` 10개 파일을 검증해 1,896,743-byte package와
  SHA-256 `5b4988f9d5aece34954c026964e962fc4dcaec924d240728c67d5df37a76efe6`을 재현했다.
- 게시글 관리 액션 단위 계약을 포함한 frontend unit 60개와 Nuxt 9개, lint 오류 0건(기존 경고 50),
  typecheck·production build와 GOAPI board service 테스트를 통과했다. GOAPI는 작성자 또는
  최고·그룹·게시판 관리자만 수정·삭제를 허용하고 상세 응답의 `isAdmin`도 같은
  `CheckPermissionByUid` 결과임을 대조했다.
- 제품 소유자 QA에서 작성자·관리자 게시글 관리 동작이 실제 화면에서도 정상임을 확인했다.
- TSBOARD runtime 합성 archive의 신규·current·dry-run·관리 업데이트·수정 감지·위험 경로·manifest와
  checksum 거부·cache 테스트를 포함해 전체 22개 테스트, format, lint, typecheck와 production build를
  통과했다. 공식 NUBO 1.3.0 archive의 실제 다운로드·설치·재실행도 검증했고 GOAPI가
  `$ORIGIN/../lib`의 glibc-hwcaps libvips를 정상 해석했다.
- 운영 이전 바이너리에서 `HTTP 500 package file unavailable`을 재현한 뒤 Market `99aad10` 배포로
  복구했다. `nubo-advance-gallery@0.2.0`의 외부·내부 download SHA-256
  `46611c10da263b9b125c01be5559af75216e527dbccb2cb098533c882bae25cc`과 preview를 확인했고, 실제 CLI
  `install --dry-run`은 파일 9개를 검증한 뒤 `app/skins`를 변경하지 않았다.

- Sensta iOS `4b429a9`·`6cd2ab0`에서 요청 취소 처리·새로고침 실패 시 사진 보존·공개 피드 페이지 추가
  로딩을 반영했다. 공지 개수와 차단 전 응답 기준으로 종료를 판단하고 중복 제거·오류 재시도·새로고침
  동시 실행을 검증했다. 단위 27개·UI 4개와 Debug/Release 빌드가 통과했으며 오늘 변경의 실기기 QA는
  남아 있다. API·Android·웹 동작 변경은 없다.

- Sensta iOS `0bc745d`·`e7098e9`에서 전체 구도 표시·핀치/두 번 탭 확대 감상과 여백 중심 상세,
  기존 `/comment/list`를 이용한 공개 댓글·답글·더 보기·재시도를 구현했다. 단위 36개·UI 6개와
  Debug/Release 빌드·캡처 QA·운영 댓글 API 확인을 마쳤고 iPhone 17 설치·실행도 확인했다. GOAPI와
  Android 코드는 변경하지 않았으며 서버 재시작·Firebase 설정은 필요 없다.

- Sensta iOS `92dace9`·`a5e2b33`에서 EXIF 요약/AI 설명을 단일 테마 패널로 묶고 댓글을 본문 아래로
  옮겼다. 공개 제목 검색·사진 격자·상세 이동도 기존 API로 추가했다. 단위 37개·UI 8개와 Debug/Release
  빌드, 라이트/다크/큰 글자 및 검색 캡처 QA를 통과했고 iPhone 17에 새 서명 앱을 설치·실행했다.
  GOAPI·Android 변경이나 서버 재시작은 필요 없다.

- Apple 로그인 변경과 후속 진단은 GOAPI unit·integration 전체와 `go vet ./...`, Ubuntu 22.04·24.04
  및 qemu64/max runtime smoke를 통과했다. Sensta iOS 전체 단위 96개, 신규 로그인·기존 계정 연결·
  연결 안내·Google 회귀·다크/큰 글자 관련 UI 5개, Debug/Release 빌드와 정적 분석을 통과했다. 캡처에서
  Apple·Google 캡슐 버튼과 버튼 바로 아래 오류 안내, 접근성 전체 높이와 연결 완료 상태를 확인했다.
- Sensta iOS 이메일 회원가입 계약을 포함한 전체 단위 99개, 회원가입 UI 1개와 기존 이메일·Google·
  Apple 로그인 및 다크/큰 글자 UI 회귀 5개, Release build와 정적 분석을 통과했다. 최신 자동 서명
  Debug 앱을 iPhone 17에 설치·실행했다.
- 이메일 로그인 레이아웃 수정 뒤 회원가입 전체 UI, 기존 이메일 로그인 성공·실패와 다크/큰 글자 UI,
  Release build와 정적 분석을 다시 통과했다. 로그인 버튼의 48pt 높이·전체 너비를 회귀 검사에 추가하고
  수정 캡처를 확인했으며 최신 서명 앱을 iPhone 17에 설치·실행했다.
- 제품 소유자가 Sensta Android 2.1.5(`versionCode 28`)의 Google Play 업데이트 반영을 완료했다.
- Sensta iOS는 기존 `POST /auth/reset-password` 공개 JSON 계약으로 비밀번호 재설정을 연결했다. 계정
  존재 여부를 숨기는 동일 완료 안내를 제공하며 전체 단위 106개·계정 UI 8개, Release build와 정적
  분석을 통과하고 서명 Debug 앱을 iPhone 17에 설치했다. 서버·Android·웹 계약 변경은 없다.
- Sensta iOS `09ae317`의 내 작품 스튜디오는 호출자 UID 없이 인증 세션으로 본인 범위를 정하고 공개·
  비공개 작품, 집계·네 정렬·페이지 추가 로드와 인증된 비공개 상세를 제공한다. 전체 단위 111개와
  스튜디오·계정·피드·좋아요·업로드·큰 글자 UI 회귀 5개, Release simulator build와 Debug 정적 분석을
  통과했고 자동 서명 Debug 앱을 iPhone 17에 설치했다.
- iOS `afb2ae4`에서 스튜디오 목록을 1:1 미리보기와 동일한 12pt 라운딩, 독립 카드로 통일했다. 실제
  사진에서 남은 원본 비율 방향 넘침은 `a9dcbfd`가 명시적 정사각형 frame 뒤에 clip을 적용해 수정했다.
  일반·큰 글자 UI 테스트 2개와 전체 단위 111개로 회귀를 확인했고, 제품 소유자가 실제 iPhone의 운영
  사진에서도 최종 1:1 crop과 카드 경계가 정상임을 확인했다.
- Sensta iOS `2bc0934`에서 인증된 미확인 업적 조회·확인 계약을 연결하고 로그인·세션 복원·앱 활성화,
  댓글 작성과 사진 업로드 뒤 한 장씩 표시하는 축하 화면을 추가했다. 서버 확인 성공 뒤에만 다음 업적으로
  넘어가며 실패 시 재시도, 계정 전환 시 대기열 격리, 기존 본인 프로필 업적 진열장 이동을 제공한다. 신규
  단위 4개와 관련 UI 2개, 영향 범위 UI 6개, Release build·정적 분석·서명 iPhone build와 설치를
  확인했다. GOAPI·Android·NUBO runtime 변경이나 서버 재시작은 필요 없다.
- 제품 소유자가 iPhone에서 새 업적 축하와 프로필 업적 진열장 이동을 확인했다. 이어 Sensta iOS
  `aa85cbd`에서 기존 인증 `GET /chat/list`, `GET /chat/history`, `POST /chat/save` 계약으로 최근 받은
  대화·대화 내역·전송을 연결하고, 계정과 다른 사진가 프로필 및 type 4 알림에서 1:1 대화로 이동하게 했다.
  신규 단위 4개, 메시지와 영향 범위 UI 6개, Release build·정적 분석·서명 iPhone build와 설치를
  확인했다. 이번 작업은 GOAPI·Android·NUBO runtime 변경이나 서버 재시작이 필요 없다.
- GOAPI `b6b9b0f`가 기존 Android push 계약을 유지하면서 iOS device 등록과 APNs alert payload를
  지원한다. 전체 test·vet와 공식 Ubuntu build·Ubuntu 24.04 및 qemu64/max runtime smoke가 통과했고,
  교체용 `dist/nubo-runtime/bin/goapi`의 SHA-256은
  `014801934b335f23d2acef3e7c21c3e05009a9cb9fb36d09aba5f7a7e2b23e01`이다. 데이터베이스 migration과
  환경 변수 변경은 없다. Sensta iOS `0864373`은 Firebase Messaging 12.18.0, 구성별 APNs entitlement,
  사용자 맥락의 권한 요청, FCM installation ID 등록·갱신·로그아웃 해제와 사진·1:1 메시지 push deep
  link를 구현했다. 단위 테스트, Release simulator·Debug 분석과 서명 iPhone build를 통과했으며,
  운영 GOAPI 반영과 Firebase plist·APNs 키 설정 및 실기기 원격 수신 검증은 남아 있다.
- 제품 소유자가 Debug·Release Firebase plist와 환경별 APNs 키를 설정했다. iPhone 15 Pro Max의 Wi-Fi
  실기기에서 Firebase 초기화, 22자 installation ID 수신과 운영 GOAPI device 등록 성공을 확인했지만 첫
  1:1 메시지 push는 수신되지 않았다. GOAPI가 multicast의 설치별 Firebase 오류를 버리던 진단 사각지대를
  `1ccf15a`에서 보완했고 전체 test·vet와 공식 Ubuntu 22.04·24.04 및 qemu64/max runtime 검증을
  통과했다. 새 교체용 binary SHA-256은
  `be57e3fc9486f95e6df186aece0737068af14a8beb58d3db84525b2f1be91d2e`다. iOS `64128c2`는 token 값을
  노출하지 않는 Debug 등록 단계 로그를 추가했으며 실기기에서 세 등록 단계 성공을 확인했다.
- 제품 소유자가 운영 서버에 Firebase service-account JSON 경로와 `FIREBASE_PROJECT_ID`,
  `FIREBASE_CREDENTIALS_FILE`을 설정하고 GOAPI `1ccf15a` runtime을 배포했다. 이후 Wi-Fi 전용 iPhone
  15 Pro Max에서 실제 1:1 메시지 원격 push 수신을 확인했다. 수신 검증 중 iOS 27 beta의 async 알림
  delegate bridge가 background 상태 복원 완료를 cooperative executor에서 호출해 발생하던 main-thread
  assertion을 iOS `d835162`에서 completion-handler delegate로 교체했고, 관련 단위 3개·서명 실기기
  Debug build·재설치 및 실제 push 수신을 통과했다.
- 제품 소유자가 실제 iPhone의 댓글·좋아요 사진 활동 push 수신과 알림 선택 시 해당 사진 상세 deep
  link를 확인했고, 운영 사진 업로드도 성공했다. Sensta iOS `642cee6`은 업로드의 쉼표 문자열 태그를
  콤마·스페이스·Return으로 확정하고 눌러 삭제하는 칩으로 바꾸며 기존 인증
  `GET /editor/suggestion/tag`의 유사 태그·사용 횟수 추천을 연결했다. 전체 단위 127개, 로그인부터 태그
  생성·추천 선택·삭제까지의 UI 회귀, Release simulator build와 Debug 정적 분석을 통과했고 서명 앱을
  iPhone 17에 설치·실행했다. 제품 소유자가 실제 iPhone에서 Android에 가까운 태그 칩 사용성을 확인했다.
  공통 API와 Android·NUBO runtime 변경은 없다.
- Sensta iOS `8e64aa0`은 업로드 사진별 회전·좌우 반전·초기화와 원본·선명·따뜻함·차가움·필름·흑백
  필터 및 강도 조절을 추가했다. 원본을 보존하다 완료할 때만 최종 JPEG를 렌더링하고 EXIF는 유지하되
  GPS와 이전 orientation을 제거한다. 전체 단위 129개와 편집·기존 태그 UI 회귀, Release simulator
  build·Debug 정적 분석을 통과했고 서명 Debug 앱을 Wi-Fi iPhone 17에 설치·실행했다. 공통 API와
  Android·NUBO runtime 변경은 없다. 제품 소유자가 실제 iPhone에서 필터·강도·회전·반전·초기화의
  동작과 사용성을 확인했다.
- Sensta iOS `3947a49`는 원본 전체와 3×3 프레임을 보며 이동·모서리 크기 조절로 업로드 사진을 자른다.
  Android의 원본·4:5·3:4와 iOS 자유 비율을 제공하고, 원본 정규화 좌표에 자르기→회전·반전→필터
  순서로 최종 JPEG를 한 번 렌더링한다. 사진별 상태, 취소·적용, 원본 픽셀과 회전 치수, 재편집 임시 파일
  정리를 검증했다. 전체 단위 132개와 편집·태그 UI 회귀, Release simulator build·Debug 정적 분석을
  통과했고 서명 Debug 앱을 Wi-Fi iPhone 17에 설치·실행했다. 서버·Android·NUBO 변경은 없다.
- Sensta iOS `221d1d2`는 Android·NUBO 웹의 기존 사용자 안전 계약으로 사진·사용자 신고와 차단·해제를
  연결했다. 신고 상태는 사진 상세·사진가 프로필·1:1 대화가 공유하며 차단 즉시 작품·대화·입력창을
  숨긴다. 로그인 피드와 검색도 인증 요청으로 서버 `blackList`를 적용하고 현재 화면의 차단 상태를 즉시
  필터링한다. 전체 단위 138개, 사진 신고→프로필 차단·해제→대화 차단 UI 흐름, Release simulator
  build와 Debug 정적 분석을 통과했다. 공통 서버·Android·NUBO runtime 변경과 운영 배포는 없다.
  제품 소유자 요청에 따라 실기기 확인은 남은 기능·테마 완료 뒤 한 번의 통합 QA에서 진행한다.
- Sensta iOS는 기존 `PATCH /editor/modify`와 `DELETE /board/remove/post` 계약으로 작성자 전용 사진
  수정·삭제를 연결했다. 수정은 기존 사진과 공개·비공개 상태를 유지하며 제목·설명과 업로드 화면 수준의
  태그 칩·추천만 바꾼다. 삭제 성공 시 상세를 닫고 피드·내 작품에서 즉시 제거한 뒤 통계를 서버와 다시
  맞춘다. 전체 단위 142개와 비공개 사진 수정→상세 반영→삭제→목록 복귀 UI 흐름, Release simulator
  build와 Debug 정적 분석을 통과했다. 공통 서버·Android·NUBO runtime 변경과 운영 배포는 없다.
- GOAPI `24bcc4d`와 Sensta iOS `ae7c315`가 앱 내 계정 삭제를 완성했다. 이메일·Google 계정은 웹과 같은
  인증 `DELETE /auth/account` 계약을 사용하고, Apple 연결 계정은 삭제 전 새 identity token·5분짜리
  authorization code·삭제 전용 nonce로 audience와 연결 subject를 현재 JWT 계정에 다시 대조한다. 서버는
  Apple token 교환과 refresh token 폐기에 성공한 뒤에만 로컬 계정을 삭제하므로 폐기 실패 시 계정과 iOS
  Keychain 세션이 유지된다.
- 탈퇴 화면은 삭제 데이터 범위, 정확한 `DELETE` 입력과 마지막 destructive 확인을 제공한다. GOAPI 전체
  테스트·vet, 공식 Ubuntu 22.04 build와 Ubuntu 24.04·qemu64/max runtime smoke, iOS 전체 단위 146개,
  이메일 계정 삭제 UI 흐름, Release simulator build와 Debug 정적 분석을 통과했다. 교체용 GOAPI binary
  SHA-256은 `8b400bc609fd60185d2b1bf919cd9f3848f66ddcb07f4cdd017326de971643f1`이다. DB migration은
  없고 운영 환경에 Apple Team ID·Key ID·Sign in with Apple `.p8` private key 설정과 runtime 교체가
  필요하다. 실기기 삭제는 최종 통합 QA에서 전용 테스트 계정으로 한 번만 확인한다.
- Sensta iOS `4ed7c19`는 Android·NUBO 웹의 공통 웜톤을 동적 라이트·다크 테마로 옮겼다. 라이트 배경
  `#F8F3EB`, 다크 배경 `#1C1612`, 라이트 주색 `#B2583A`, 다크 주색 `#DB8F6C`와 surface·container·
  outline·on-primary 계층을 계정·탐색·상세·알림·메시지·스튜디오·업로드·편집·신고·탈퇴 화면에
  일관되게 적용하되, 사진 감상과 자르기 작업 공간은 검은 캔버스를 유지했다. 라이트·다크·큰 글자
  캡처를 확인했고 전체 단위 147개가 통과했다. UI는 전체 묶음 32개 중 30개 통과 뒤 자동화 문제 2개를
  보정해 각각 재실행·통과했으며 Release simulator build와 Debug 정적 분석도 통과했다. 기능 구현은
  마감했고 실제 iPhone의 한 번짜리 최종 통합 QA만 남았다.
- 운영 `/var/www/sensta.me/bin/goapi`와 실행 프로세스가 계정 삭제용 GOAPI `24bcc4d`의 검증된 SHA-256과
  일치함을 확인하고, Apple Team ID·Key ID와 저장소 밖 `/etc/nubo/apple`의 권한 `600` `.p8` 경로를
  운영 `.env`에 설정했다. 기존 `.env`와 runtime은
  `/var/backups/sensta-goapi-20260906-213548-apple-delete`에 보존했다. tmux의 GOAPI를 재시작한 뒤
  내부·외부 health와 DB readiness, version, 개인정보·약관·탈퇴 웹 페이지가 모두 HTTP 200이고 Apple
  탈퇴 endpoint 두 개가 미인증 요청에 HTTP 401을 반환하는 것을 확인했다.

## Next action

1. 구현 에이전트가 `.ai/FEEDBACK.md`의 배포 차단 문제와 미구현 화면을 수정하고
   실제 DB/API 검증 및 `.ai/TASK.md` 갱신을 마친 뒤 재검토를 요청한다.
2. 브라우저에서 게시글·댓글의 네 정렬을 저장·재진입하고 기본/고급 스킨 상세 표시를 확인한다.
   Firefox에서는 양쪽 정렬된 댓글 문단의 줄 배치도 확인한다.
3. Galaxy 실제 기기에서 2.1.7의 다중 사진 업로드, 태그 추천, 비밀번호 재설정, 메시지 목록·사진가 통계와
   로그아웃 후 세션 복원 방지를 통합 확인한 뒤 AAB를 Play Console에 업로드한다.
4. 실제 iPhone에서 자르기 조합, 알림 읽음, JPEG·HEIC 다중 업로드와 신고·차단·게시글 관리·계정 삭제·
   라이트/다크 테마를 한 번의 최종 통합 QA로 확인한다. 삭제는 복구 가능한 전용 테스트 계정만 사용한다.
5. 통합 QA 뒤 전용 지원 URL, App Privacy 수집표와 TestFlight·App Store 제출 자료를 준비한다. 실제 운영
   요구 전에는 수여 취소·감사 UI, 단계형·상태형 배지와 추가 자동 업적을 확장하지 않는다.
