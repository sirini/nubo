# NUBO v2 CLI (`./bin/nubo`) 레퍼런스

`./bin/nubo`는 NUBO v2의 최초 설치, 상태 진단, 공식 GOAPI·libvips 런타임 준비, CLI 자체 업데이트를 담당하는 **Pi 스타일 미니멀 TUI/CLI 도구**입니다.

> v2.0.0부터 실패한 외부 스킨 마켓플레이스·다운로드/업로드 기능은 완전히 제거하고, 설치와 운영 안전성에만 집중하도록 단순화했습니다.

---

## 명령어 한눈에 보기

| 명령어 | 역할 |
| :--- | :--- |
| `./bin/nubo` | Pi 스타일 블록 조립 로고가 있는 대화형 미니멀 TUI 실행 |
| `./bin/nubo setup` *(별칭 `init`)* | 최초 설치 마법사 — `.env`와 `.env.goapi`를 `0600` 권한으로 안전 생성 |
| `./bin/nubo doctor` | Node.js, GOAPI 런타임, `.env` 권한, 프로덕션 빌드, 로컬 헬스 진단 |
| `./bin/nubo download` | 현재 체크아웃과 호환되는 공식 `bin/goapi` 및 `lib/`(libvips) SHA-256 검증 설치 |
| `./bin/nubo update` | NUBO CLI 바이너리 자체만 검증 후 원자적 교체 |
| `./bin/nubo version` | 현재 CLI 버전 확인 |

---

## 1. `./bin/nubo setup` (최초 설치 마법사)

대화형 터미널에서 실행하면 5단계(사이트 기본 정보 → 최초 관리자 & 난수 시크릿 자동 생성 → DB → AI 모드 → 요약 확인)를 거쳐 `.env`와 `.env.goapi`를 생성합니다. 기존 파일이 이미 있으면 `--force` 없이는 절대 덮어쓰지 않습니다.

### 비대화형(자동화 / 스크립트 / AI 에이전트용) 예시
```bash
./bin/nubo setup \
  --non-interactive \
  --title "우리 사진 동호회" \
  --domain "https://photos.example.com" \
  --lang ko \
  --admin-email "admin@example.com" \
  --admin-password "your-strong-password" \
  --db-host localhost \
  --db-port 3306 \
  --db-name nubo \
  --db-user nubo \
  --db-pass "your-db-password" \
  --ai-mode openai \
  --ai-key "sk-..." \
  --ai-model "gpt-6-luna" \
  --ai-budget "5.00" \
  --json
```

### 사내 폐쇄망 OpenAI 호환 API 설정 예시
```bash
./bin/nubo setup \
  --non-interactive \
  --title "사내 기술 커뮤니티" \
  --domain "https://community.corp.internal" \
  --admin-email "admin@corp.internal" \
  --admin-password "your-strong-password" \
  --db-name nubo --db-user nubo --db-pass "db-pass" \
  --ai-mode compatible \
  --ai-base-url "https://llm.corp.internal/v1" \
  --ai-model "internal-qwen" \
  --ai-effort "auto" \
  --ai-headers "X-Corp-App-Id: nubo; X-Tenant-Id: rnd" \
  --ai-insecure-tls
```

- `--dry-run`: 파일을 쓰지 않고 입력값 검증만 수행
- `--force`: 기존 `.env` / `.env.goapi` 덮어쓰기 허용
- `--json`: 자동화를 위한 JSON 결과 출력

---

## 2. `./bin/nubo doctor` (상태 진단)

```bash
./bin/nubo doctor            # 파일·런타임·권한·빌드 점검
./bin/nubo doctor --live     # 로컬 GOAPI(/ready)·Web(/health) 응답까지 점검
./bin/nubo doctor --json     # CI/모니터링용 JSON 출력
```

---

## 3. `./bin/nubo download` & `./bin/nubo update`

```bash
./bin/nubo download --dry-run   # 변경 없이 체크섬·버전 확인
./bin/nubo download --yes       # 기존 bin/goapi·lib 교체 확인 생략
./bin/nubo update --dry-run     # 새 CLI 버전 확인만 수행
./bin/nubo update               # CLI 자체 업데이트
```

- 파이프/CI 환경 또는 `NO_COLOR=1`에서는 애니메이션 없는 평문 출력으로 자동 전환됩니다.
- `--plain`, `--json` 플래그로 출력 형식을 명시할 수 있습니다.
- `nubo` CLI는 **소스 Git 변경, DB 마이그레이션, Nuxt 빌드, 실행 중인 서버 재시작을 운영자 몰래 수행하지 않습니다.**

---

## 4. 소스에서 CLI 직접 실행·빌드하기 (개발자용)

```bash
cd tools/nubo
go run .          # Pi 스타일 TUI 즉시 체험
go test -v ./...  # CLI 단위 테스트 실행
```
