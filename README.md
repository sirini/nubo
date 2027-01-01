# 🐿️ NUBO v2

<p align="center">
  <strong>Go 백엔드의 압도적인 속도와 Nuxt 4 SSR, AI 글쓰기 코치가 하나로 결합된<br/>현대적인 오픈소스 한국형 커뮤니티 빌더 (Community OS)</strong>
</p>

<p align="center">
  <a href="https://github.com/sirini/nubo/releases/latest"><img src="https://img.shields.io/github/v/release/sirini/nubo?style=flat-square&color=C86442" alt="Release"></a>
  <img src="https://img.shields.io/badge/Frontend-Nuxt%204.7%20%2B%20Vite%208-00DC82?style=flat-square" alt="Nuxt 4">
  <img src="https://img.shields.io/badge/Backend-Go%20%2B%20Fiber%20v3-00ADD8?style=flat-square" alt="Go Fiber v3">
  <img src="https://img.shields.io/badge/License-MIT-5D6D7E?style=flat-square" alt="License">
</p>

NUBO는 사진 커뮤니티, 개인·팀 블로그, 자유 게시판, 매거진 뉴스, 사내 인트라넷 커뮤니티를 빠르고 세련되게 구축·운영할 수 있는 오픈소스 커뮤니티 플랫폼입니다.

> **현재 버전**: `v2.10.0` · **지원 환경**: Ubuntu 22.04+ Linux (amd64), Node.js `22.22.3+` / `24.15.0+` / `26+`, MySQL 8 / MariaDB 10.6+

---

## 왜 PHP 게시판(그누보드·라이믹스) 대신 NUBO v2인가요?

그누보드(Gnuboard)나 라이믹스(Rhymix/XE)로 커뮤니티나 SI 프로젝트를 운영해 보신 분이라면, 트래픽이 늘거나 사진·댓글이 쌓일수록 PHP 기반 구조에서 느끼는 한계를 잘 아실 겁니다. NUBO v2는 한국형 커뮤니티 운영 문법은 그대로 계승하면서 **엔진과 사용자 경험을 2026년 기준으로 완전히 다시 설계**했습니다.

| 비교 항목 | 기존 PHP 기반 게시판 (그누보드 · 라이믹스 등) | **NUBO v2 (Go + Nuxt 4 SSR)** |
| :--- | :--- | :--- |
| **백엔드 성능 & 동시성** | 요청마다 PHP 프로세스 부트스트랩, 동시 접속 시 FPM 병목·CPU 급증 | **네이티브 Go 바이너리(Fiber v3 + `goccy/go-json`)** · 고루틴 병렬 조회 · N+1 SQL 제거 · MySQL 단일 왕복(`interpolateParams`) · Brotli/Gzip 압축. **저사양 가상서버 1대에서도 체감될 만큼 압도적으로 빠릅니다.** |
| **사진 · 미디어 처리** | GD/ImageMagick 기반의 무거운 이미지 리사이즈, 갤러리 로딩 지연 | **C 네이티브 `libvips` 내장** — 고해상도 사진 다중 업로드·WebP 변환·EXIF 추출·다크룸 전체화면 뷰어·AI 이미지 검색 색인까지 순식간에 처리 |
| **프론트엔드 & SEO** | 서버 PHP 템플릿 + jQuery 혼재, 모바일/다크모드 커스터마이징 부담 | **Nuxt 4 SSR + Vite 8 + Vue 3 + Tailwind 4** — 검색엔진 최적화(SSR)와 SPA급 화면 전환, 웜톤 미니멀 라이트/다크, **한국어·영어 즉시 전환(i18n)** 기본 내장 |
| **글쓰기 에디터 & AI** | 구형 에디터, 글쓰기 장벽을 낮춰주는 AI 보조 없음 | **Sticky Tiptap 에디터**(표·Shiki 코드 하이라이팅·이미지 크기/정렬·YouTube·임시저장) + **내장 AI 글쓰기 코치**(백지 깨기·초안 검토·원클릭 맞춤법 반영·문장 다듬기) |
| **포인트 · 보상 순환** | 포인트가 쌓여도 쓸 곳이 애매함 | **포인트 ↔ AI 순환 경제**: 글·댓글·첫 리액션·`도움됐어요` 감사로 포인트를 모으고 AI 도우미에 사용 · **자동 등업(Lv.1~8)** · **영구 업적 배지 & 축하 모달** · **`@멘션` 알림** |
| **운영 & 비용 통제** | 복잡한 설정 파일·코드 수정 필요 | **관리자 콘솔에서 재빌드 없이 즉시 제어**: 금지어 필터, 도배 방지 쿨다운, 자동 등업 기준, **월별 AI USD 예산 하드 캡**, 사내망 커스텀 헤더·사설 SSL 지원 |

> **성능에 민감한 커뮤니티 운영자·SI 개발자라면**: PHP 기반 커뮤니티에서 반응 속도와 사진 처리, 현대적인 모바일 UX 때문에 대안을 찾고 계셨다면 NUBO v2는 후회 없는 선택입니다.

---

## 아키텍처 한눈에 보기 (백엔드는 건드리지 마세요!)

```text
[ 브라우저 / 모바일 ]
        │
     [ Nginx (TLS / 리버스 프록시) ]
        │
        ├──▶ [ NUBO Web (Nuxt 4 SSR · 포트 3000) ]  ◀── 사이트 개조·스킨 커스터마이징은 여기만!
        │            │  (내부 API 프록시)
        └──▶ [ GOAPI (Go 네이티브 바이너리 · 포트 3006) ] ──▶ [ MySQL / MariaDB ]
                     │
                     └── libvips (WebP 썸네일·EXIF) / OpenAI·OpenRouter·사내 LLM
```

**핵심 원칙**: 일반 운영자와 사이트 제작자는 **[GOAPI](https://github.com/sirini/goapi) 백엔드 소스를 따로 받거나 Go 언어를 배울 필요가 없습니다.** NUBO에 포함된 `./bin/nubo download`가 검증된 공식 `goapi` 바이너리와 `libvips`를 자동으로 준비합니다. 사이트에 맞춘 디자인과 화면 개조는 **NUBO의 `app/skins/` 스킨 폴더**에서만 깔끔하게 작업하시면 됩니다.

---

## 주요 기능

- **통일된 미니멀 스킨 14종 (`nubo-minimal-*`)**: 게시판, 블로그, 사진 갤러리, 뉴스·매거진, 중고거래, 구매 정보, 기본 홈, 사진가 전용 홈(`sensta-home`), 프로필, 인증, 정책, 에러, 관리자 콘솔 — 전 스킨 **라이트/다크 + 한국어·영어(i18n)** 완비
- **계열 스킨**: 커뮤니티용 블록, 사진용 전시실과 폴리오, 게시판용 픽셀. 폴리오와 픽셀은 로그인·프로필·정책·오류·관리 화면까지 한 가지 모습으로 이어지고, 관리 화면에서 한 번에 맞춤
- **속도**: 같은 컴퓨터에서 Bun으로 실행했을 때 회원 화면을 그누보드5보다 1초에 약 1.3배, 비회원 화면을 약 26배 많이 보냄. 글 1만 개인 라이믹스보다는 약 3.4배와 60배. 잰 방법과 진 항목은 [속도 비교](docs/SPEED_COMPARISON.md)에 정리
- **그누보드5·라이믹스에서 옮기기 (베타)**: 회원, 게시판, 글, 댓글, 첨부 파일을 명령 하나로 가져옴. 예전 아이디·비밀번호 로그인과 예전 글 주소 연결까지 이어짐. 문제는 admin@nubohub.org 로 신고
- **사진 편집**: 올리기 전에 자르기, 회전, 기울기, 밝기·색 보정. 프로필 사진은 원 안에 맞춤
- **아이템 페이지 (`/item`)**: 운영자가 정한 제품·장소·주제마다 회원의 글, 후기, 구매 정보, 중고 매물, 사진, 평균 가격을 한곳에 모음. 필요 없는 사이트는 끌 수 있음
- **검색 노출**: `/sitemap.xml`, 구조화 정보, 링크 미리보기, AI 도우미용 `/llms.txt`를 자동으로 만들고 비공개 게시판과 비밀글은 제외
- **중고거래와 구매 게시판**: 매물 조건 검색, 찜, 매물별 대화, 구매자 확인을 거친 거래 후기, 할인율·종료일·제휴 표시가 있는 외부 구매 링크, 공식 페이지에서 제품 소개 불러오기 (결제·주문은 다루지 않음)
- **댓글 이모티콘 (`/sticker`)**: 회원이 만든 그림·GIF 묶음을 관리자가 확인해 공개하고, 다른 회원은 포인트로 받아 댓글에 사용. 크레파스로 그린 움직이는 로봇 32종을 기본 제공
- **악성 이용자 대응**: 글·댓글·메시지 신고와 원문 보존, 기능별 기간 제한과 이력, 신규 회원의 링크·대화·판매 글 제한
- **AI 글쓰기 코치 & 예산 통제 (`/admin/ai`)**: 백지 깨기(아웃라인), 초안 검토(맞춤법 원클릭 반영·논지 조언·제목/태그 추천), 선택 문장 다듬기 — **OpenAI(`gpt-6-luna`), OpenRouter, Google Gemini, Ollama, 사내 폐쇄망 API(커스텀 헤더 + 사설 SSL `verify=False` + 연결 테스트)** 모두 지원
- **커뮤니티 성장 & 보상 루프**: 자동 레벨업(Lv.1~8), 프로필 성장 바 & 포인트 내역, 영구 업적 배지 12종 + 관리자 커스텀 배지, 20종 리액션, 다층 댓글 스레드, `@멘션` 알림, 댓글 `도움됐어요` 감사 포인트
- **Pi 스타일 미니멀 TUI (`./bin/nubo`)**: 대화형 설치 마법사(`setup`), 상태 진단(`doctor`), 공식 런타임 검증 다운로드(`download`), CLI 업데이트(`update`)
- **실전 보안 & 운영 도구 (`/admin/system`, `/admin/logs`)**: 금지어 필터, 글/댓글 도배 방지 쿨다운, 초대 전용 가입, 보안 감사 로그(CSV 내보내기), Resend 이메일 인증·단체 메일, Apple/Google/Naver/Kakao 소셜 로그인

---

## 5분 빠른 시작

가상서버(VPS, Ubuntu 22.04+ 권장)에서 바로 시작하는 흐름입니다. 자세한 단계와 Nginx 설정은 **[설치·운영 가이드](docs/GETTING_STARTED.md)**를 참고하세요.

```bash
# 1. NUBO 소스 내려받기
git clone https://github.com/sirini/nubo.git
cd nubo

# 2. Pi 스타일 미니멀 설치 마법사 실행 (.env 및 .env.goapi 안전 생성)
./bin/nubo setup

# 3. 검증된 공식 GOAPI 백엔드 & libvips 내려받기 (Go 설치 불필요)
./bin/nubo download

# 4. DB 테이블 및 최초 관리자 계정 초기화 (최초 1회 / 멱등 실행)
NUBO_ENV_FILE=.env.goapi ./bin/goapi install

# 5. 웹 의존성 설치 및 프로덕션 빌드 (Vite 8 · 약 15초)
npm ci
npm run build

# 6. 상태 최종 점검
./bin/nubo doctor
```

준비가 끝나면 두 프로세스를 실행합니다 (systemd, tmux, PM2 중 선호하는 방식 사용):

```bash
NUBO_ENV_FILE=.env.goapi ./bin/goapi   # 백엔드 API (127.0.0.1:3006)
npm start                              # Nuxt 4 SSR 웹 (포트 3000)
```

> **저사양 가상서버(1~2GB RAM)를 쓰시나요?** 서버에서 직접 `npm run build`를 돌리지 않고, 내 PC에서 빌드한 `.output`만 `rsync`로 무중단 배포하는 **[로컬 빌드 원격 배포 스크립트(`scripts/deploy-frontend.sh`)](docs/GETTING_STARTED.md#저사양-서버를-위한-로컬-빌드-원격-배포)**도 기본 제공됩니다.

---

## 📚 문서 가이드

필요한 주제에 맞춰 아래 가이드를 바로 확인하세요.

| 문서 | 대상 및 내용 |
| :--- | :--- |
| **[설치 · 운영 · 배포 가이드](docs/GETTING_STARTED.md)** | PHP 호스팅에서 VPS로 넘어오는 분들을 위한 서버 준비, `./bin/nubo setup`, Nginx 설정, systemd/tmux 운영, 로컬 빌드 원격 배포 |
| **[그누보드5에서 옮기기 (베타)](docs/GNUBOARD5_IMPORT.md)** | 준비, 확인과 실행, 옮겨지는 것과 옮겨지지 않는 것, 예전 주소 연결, 문제 신고 |
| **[라이믹스에서 옮기기 (베타)](docs/RHYMIX_IMPORT.md)** | 준비, 확인과 실행, 그룹 권한과 사진 게시판, 예전 주소 연결, 문제 신고 |
| **[스킨 구조 & 내 사이트 맞춤 개조 가이드](docs/SKIN_CUSTOMIZATION.md)** | 그누보드 `skin/`과 비교해 이해하는 NUBO 스킨 구조, 새 스킨 만들기 5단계, 관리자 적용, AI 코딩 도구로 스킨 만드는 팁 |
| **[커스터마이징한 사이트에 NUBO 업데이트 반영하기](docs/UPDATING_CUSTOM_SITE.md)** | `git clone` 후 사이트에 맞게 수정해 쓰다가 NUBO 새 버전이 나왔을 때, 내 변경 사항을 잃지 않고 업데이트하는 Git 실전 절차 |
| **[AI 글쓰기 코치 & 사내망 게이트웨이 설정](docs/AI_GUIDE.md)** | OpenAI·OpenRouter·Gemini·Ollama·사내망(커스텀 헤더/사설 SSL) 연결, 월별 예산 캡과 포인트 순환 경제 운영 팁 |
| **[NUBO CLI (`./bin/nubo`) 레퍼런스](docs/NUBO_CLI.md)** | `setup`, `doctor`, `download`, `update` 명령어와 비대화형(`--json`) 자동화 옵션 상세 |
| **[v2.10.0 릴리즈 노트](docs/releases/v2.10.0.md)** | 회원 그룹과 그룹만 들어가는 게시판, 운영자도 글쓴이를 모르는 익명 게시판 |
| **[v2.9.0 릴리즈 노트](docs/releases/v2.9.0.md)** | 공지 창, 메뉴 고치기, 고정 화면, 운영자 나누기, 글 수정 기록, 주소 막기, 게시판 글쓰기 규칙, 회원 목록 엑셀 |
| **[v2.8.0 릴리즈 노트](docs/releases/v2.8.0.md)** | 기기를 오가는 임시 저장, 새 글 모아 보기, 회원의 모든 글과 댓글, 글 양식, 글 복사, 내려받은 횟수 |
| **[v2.7.0 릴리즈 노트](docs/releases/v2.7.0.md)** | 분류별로 골라 보기, 정렬, 쪽 번호, 앞뒤 글, 제목+본문·댓글 검색, 공유, 긴 댓글 모두 보기 |
| **[v2.6.0 릴리즈 노트](docs/releases/v2.6.0.md)** | 분류를 하나씩 더하고, 이름과 순서를 바꾸고, 지울 때 글을 옮길 곳을 고르기 |
| **[v2.5.1 릴리즈 노트](docs/releases/v2.5.1.md)** | 분류를 고르지 않은 글이 저장되지 않던 문제, DB 오류 원문 노출 수정 |
| **[v2.5.0 릴리즈 노트](docs/releases/v2.5.0.md)** | 라이믹스에서 옮기기(베타), 비밀 댓글 쓰기, 스크랩, 투표, 휴지통, 동의 기록 |
| **[v2.4.0 릴리즈 노트](docs/releases/v2.4.0.md)** | 그누보드5에서 옮기기(베타), 픽셀 스킨, 속도 비교, 비밀 댓글 |
| **[v2.3.0 릴리즈 노트](docs/releases/v2.3.0.md)** | 화면과 검색 속도 개선, 로그인 풀림 수정, Bun 실행 지원 |
| **[v2.2.0 릴리즈 노트](docs/releases/v2.2.0.md)** | 폴리오·파란 화면 스킨, 사진 편집, 아이템 후기, 검색 노출 |
| **[v2.1.1 릴리즈 노트](docs/releases/v2.1.1.md)** | 바로 쓸 수 있는 움직이는 기본 이모티콘 32종 |
| **[v2.1.0 릴리즈 노트](docs/releases/v2.1.0.md)** | 중고거래·구매 정보·아이템 페이지, 출석과 레벨 보상, 댓글 이모티콘, 신고와 이용 제한 |
| **[v2.0.3 릴리즈 노트](docs/releases/v2.0.3.md)** | 설치 마법사로 새로 설치한 사이트가 연결되지 않던 문제 수정 |
| **[v2.0.2 릴리즈 노트](docs/releases/v2.0.2.md)** | 비밀번호 변경 시 현재 비밀번호 확인, 네이버 로그인을 네이버 고유 ID로 연결 |
| **[v2.0.1 릴리즈 노트](docs/releases/v2.0.1.md)** | 보안 업데이트(KVE-2026-4081), 새 스킨 두 계열, 리액션 20종 |
| **[v2.0.0 릴리즈 노트](docs/releases/v2.0.0.md)** | v2.0.0의 전체 변경 사항과 v1.x 업그레이드 안내 |
| **[운영·보안 심화 문서](docs/)** | [Nginx 실제 IP 전달](docs/NGINX_CLIENT_IP.md) · [보안·방문 로그](docs/SECURITY_LOGS.md) · [법적 고지·개인정보](docs/LEGAL_POLICIES.md) · [의존성 정책](docs/DEPENDENCY_UPDATES.md) |

---

## 커뮤니티 & 라이선스

- 공식 사이트 & 쇼케이스: [https://nubohub.org](https://nubohub.org)
- 백엔드 저장소 (일반 운영자는 직접 clone 불필요): [https://github.com/sirini/goapi](https://github.com/sirini/goapi)
- 라이선스: [MIT License](LICENSE)
- 기본 이모티콘 `크레파스 로봇`, `크레파스 로봇 영화관`: The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the [Creative Commons 3.0 Attribution License](https://creativecommons.org/licenses/by/3.0/).
