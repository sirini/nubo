# NUBO v2 설치 · 운영 · 배포 완전 가이드

이 문서는 **그누보드나 라이믹스(XE) 같은 PHP 기반 커뮤니티를 운영해 본 경험이 있는 운영자**와 **SI 개발자**가 가상서버(VPS)에 NUBO v2를 처음 설치하고 안정적으로 운영하는 과정을 단계별로 안내합니다.

---

## 1. PHP 호스팅과 무엇이 다른가요?

기존 PHP 게시판은 월 몇천 원짜리 공유 웹호스팅에 FTP로 파일을 올리면 동작했습니다.
반면 NUBO v2는 **Go 백엔드 프로세스(`goapi`)**와 **Node.js SSR 웹 프로세스(`Nuxt 4`)**가 상시 메모리에 떠서 요청을 즉각 처리하는 현대적인 애플리케이션 구조입니다.

- **필요한 서버**: Ubuntu 22.04 이상 Linux (x86_64 / amd64) 가상서버(VPS) 1대
  - 최소 사양: 1~2 vCPU, 2GB RAM (로컬 빌드 배포 방식 사용 시 1GB RAM 서버에서도 매우 쾌적하게 운영 가능)
  - 권장 사양: 2 vCPU, 4GB RAM 이상
- **필수 소프트웨어**:
  - **Node.js** `22.22.3+`, `24.15.0+`, 또는 `26+`
  - **MySQL 8.0+** 또는 **MariaDB 10.6+**
  - **Nginx** (HTTPS/TLS 인증서 및 리버스 프록시)
- **설치하지 않아도 되는 것**:
  - **Go 언어 컴파일러, C 컴파일러, `libvips-dev`는 설치할 필요 없습니다.** `./bin/nubo download`가 검증된 공식 바이너리를 그대로 내려받아 준비합니다.

---

## 2. 데이터베이스 준비 (최초 1회)

MySQL 또는 MariaDB에 NUBO 전용 데이터베이스와 계정을 만듭니다.

```sql
CREATE DATABASE nubo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE USER 'nubo'@'localhost' IDENTIFIED BY '강력한_비밀번호';
GRANT ALL PRIVILEGES ON nubo.* TO 'nubo'@'localhost';
FLUSH PRIVILEGES;
```

---

## 3. NUBO 내려받기 및 Pi 스타일 설치 마법사 실행

```bash
git clone https://github.com/sirini/nubo.git
cd nubo
./bin/nubo
```

`./bin/nubo`를 실행하면 미니멀한 TUI 메뉴가 열립니다. **최초 설치 마법사**를 선택하거나 바로 `./bin/nubo setup`을 실행하세요.

마법사는 다음 5단계만 물어보고, 복잡한 JWT·Sync 보안 키는 암호학적으로 안전한 난수로 자동 생성합니다:

1. **커뮤니티 기본 정보**: 사이트 이름, 접속 도메인(`https://community.example.com`), 기본 언어(`ko` / `en`)
2. **최초 관리자 계정**: 관리자 이메일, 비밀번호(8자 이상)
3. **데이터베이스 연결**: 호스트, 포트, DB 이름, 사용자, 비밀번호
4. **AI 글쓰기 어시스턴트 (선택)**: `나중에 설정(끔)` / `OpenAI API` / `사내 OpenAI 호환 API`
5. **요약 확인**: `.env`(웹용)와 `.env.goapi`(백엔드용)를 **`0600` 보안 권한**으로 안전하게 생성

> 비대화형(스크립트/AI 자동화)으로 실행하려면 `./bin/nubo setup --non-interactive ...` 옵션을 사용할 수 있습니다. 자세한 옵션은 [NUBO CLI 가이드](NUBO_CLI.md)를 참고하세요.

---

## 4. 공식 백엔드(GOAPI) 준비 및 DB 초기화

```bash
# 공식 GOAPI 바이너리와 libvips 런타임 내려받기 (SHA-256 자동 검증)
./bin/nubo download

# DB 테이블, 기본 게시판(free, photo), 최초 관리자 계정, 기본 업적 12종 생성
NUBO_ENV_FILE=.env.goapi ./bin/goapi install
```

> **그누보드5, 라이믹스, 워드프레스를 운영하고 있었나요?** 여기까지 마친 다음 회원과 글을 옮겨 올 수 있습니다(베타). [그누보드5에서 옮기기](GNUBOARD5_IMPORT.md), [라이믹스에서 옮기기](RHYMIX_IMPORT.md), [워드프레스에서 옮기기](WORDPRESS_IMPORT.md)

`goapi install`은 **멱등(idempotent)**하게 설계되어 있습니다. 이미 만들어진 테이블이나 회원·게시글 데이터는 건드리지 않고 새로 추가된 컬럼이나 테이블만 안전하게 반영합니다.

---

## 5. 웹 빌드 및 상태 점검

```bash
npm ci
npm run build
./bin/nubo doctor
```

`./bin/nubo doctor`가 Node.js, GOAPI 런타임, `.env` 보안 권한, `.output` 프로덕션 빌드를 체크리스트로 확인해 줍니다.

---

## 6. 프로세스 실행 (systemd / tmux / PM2)

NUBO는 백엔드(`goapi`, 기본 `127.0.0.1:3006`)와 프론트엔드(`Nuxt 4`, 기본 `3000`) 두 프로세스로 동작합니다.

### 빠른 테스트 실행 (tmux 예시)
```bash
# 창 1: GOAPI 백엔드
NUBO_ENV_FILE=.env.goapi ./bin/goapi

# 창 2: NUBO 웹 프론트엔드 (반드시 NODE_ENV=production으로 실행!)
npm start
```

> **주의**: `node .output/server/index.mjs`를 직접 실행할 때는 반드시 `NODE_ENV=production`을 포함하세요 (`npm start`는 기본 포함). 개발 모드로 실행하면 SSR 메모리 사용량이 누적될 수 있습니다.

### Bun으로 실행하기 (선택)

웹 서버는 Node.js로 잘 동작합니다. 서버의 CPU가 SSE4.2를 지원하면 같은 빌드를 Bun으로 실행해 회원 화면을 더 빨리 만들 수 있습니다. 먼저 쓸 수 있는지 확인합니다. `sse4_2`가 나오지 않으면 Node.js를 그대로 씁니다.

```bash
grep -m1 -ow sse4_2 /proc/cpuinfo
```

Bun을 설치합니다. 마지막 줄에 `1.5.0`이 나오면 됩니다.

```bash
sudo apt install -y unzip
curl -fsSL https://bun.sh/install | bash -s "bun-v1.5.0"
sudo install -m 755 ~/.bun/bin/bun /usr/local/bin/bun
bun --version
```

웹을 끄고 `npm start` 대신 다음 명령으로 켭니다. 되돌리려면 `npm start`로 다시 켜면 됩니다.

```bash
npm run start:bun
```

systemd로 운영할 때의 설정은 [웹 서버를 Bun으로 실행하기](BUN_RUNTIME.md)에 있습니다.

### 상시 운영 (systemd 또는 PM2)
저장소의 `deploy/systemd/` 아래에 참고용 systemd 유닛 템플릿(`nubo-goapi.service.in`, `nubo-web.service.in`)이 제공됩니다. PM2를 쓰신다면 위 두 명령을 그대로 등록하시면 됩니다.

---

## 7. Nginx 리버스 프록시 구성

외부 HTTPS 요청은 Nginx가 받아 NUBO 웹(`3000`)과 업로드 파일(`/upload`)로 전달합니다. (`deploy/nginx/nubo.conf.in` 템플릿 참고)

```nginx
server {
    listen 443 ssl http2;
    server_name community.example.com;

    # TLS 인증서 (Let's Encrypt / Certbot 등)
    ssl_certificate     /etc/letsencrypt/live/community.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/community.example.com/privkey.pem;

    client_max_body_size 100M;

    # 업로드 정적 파일 직접 서빙 (가장 빠름)
    location /upload/ {
        alias /home/ubuntu/nubo/upload/;
        expires 30d;
        add_header Cache-Control "public, immutable";
        # 업로드 파일이 사이트 권한으로 실행되지 않게 한다.
        add_header X-Content-Type-Options "nosniff" always;
        add_header Content-Security-Policy "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox" always;
    }

    # 소셜 로그인 콜백과 모바일 앱이 사용하는 GOAPI 주소
    location /goapi/ {
        proxy_pass http://127.0.0.1:3006;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # NUBO Nuxt 4 웹 + /api 내부 프록시
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 130s; # 고추론 AI 초안 검토 대응
    }
}
```

> 실제 방문자 IP를 보안 로그에 정확히 기록하려면 [Nginx 클라이언트 IP 가이드](NGINX_CLIENT_IP.md)를 함께 확인하세요.

---

## 8. 저사양 서버를 위한 로컬 빌드 원격 배포

1~2GB 메모리의 저사양 가상서버에서는 서버 안에서 `npm run build`를 돌리지 말고, **내 개발 PC에서 빌드한 `.output` 결과물만 `rsync`로 전송**하는 방식이 훨씬 빠르고 안전합니다.

1. 로컬 NUBO 폴더에 `.env.deploy` 파일을 만듭니다 (`.gitignore` 처리됨):
   ```bash
   NUBO_DEPLOY_HOST=ubuntu@your-server-ip
   NUBO_DEPLOY_DIR=/home/ubuntu/nubo
   NUBO_TMUX_SESSION=nubo
   NUBO_TMUX_WINDOW=web
   NUBO_DEPLOY_PORT=3000
   ```
2. 원격 배포 스크립트 실행:
   ```bash
   ./scripts/deploy-frontend.sh --env-file .env.deploy
   ```
   로컬에서 `npm run build` 실행 → `.output`만 `rsync` 전송 → tmux 웹 프로세스 재시작 → 20초 헬스체크 수행 → 실패 시 `.output-prev`로 자동 롤백합니다.

GOAPI까지 함께 배포하거나 여러 사이트를 운영한다면 [운영 서버 배포 절차](REMOTE_DEPLOY.md)를 따르세요.

---

## 9. 설치 직후 관리자 콘솔 추천 설정

브라우저에서 관리자 계정으로 로그인한 뒤 **`/admin`** 으로 이동하세요:

1. **게시판 관리 (`/admin/boards`)**: 원하는 주제별 게시판(자유 게시판, 블로그, 사진 갤러리, 뉴스·매거진 등)과 스킨 지정
2. **운영 정책 (`/admin/system`)**: 사이트 이름·소개, 금지어 목록, 도배 방지 쿨다운(예: 글 15초, 댓글 5초), Lv.1~8 자동 등업 기준 설정
3. **AI · 포인트 정책 (`/admin/ai`)**: AI 글쓰기 코치를 쓰실 경우 전원 스위치를 **ON**으로 켜고, 월별 예산 상한(예: `$5.00`)과 `[연결 테스트]` 확인 후 저장 ([AI 설정 가이드](AI_GUIDE.md) 참고)
4. **스킨 관리 (`/admin/skins`)**: 사진 커뮤니티라면 홈 스킨을 `nubo-minimal-sensta-home`으로, 종합 커뮤니티라면 `nubo-minimal-home`으로 선택 후 적용
