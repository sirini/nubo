# 운영 서버 배포 절차

개발 PC(WSL 포함)에서 빌드해 운영 서버로 보내는 절차다. 사람과 Claude Code 같은 코딩 도구가 함께 쓴다.
서버에서는 빌드하지 않는다. 메모리가 작아 Nuxt 빌드가 멈출 수 있다.

이 저장소는 공개되어 있다. 실제 접속 계정, 서버 경로, 비밀번호는 문서나 커밋에 적지 않고 `.env.deploy*`에만 둔다.

## 1. 무엇을 배포할지 정하기

| 바뀐 것 | 할 일 |
|---|---|
| `goapi.git`의 Go 코드 | GOAPI 배포 |
| GOAPI의 DB 구조(`install`이 처리하는 변경) | GOAPI 배포에 `--install` 추가 |
| `nubo.git`의 웹 코드 | 웹 배포 |
| 둘 다 | GOAPI를 먼저, 웹을 나중에 배포 |
| 문서만 | 배포하지 않음 |

`docs/PROJECT_STATUS.md`의 "배포" 항목과 `git log`로 아직 보내지 않은 커밋과 DB 변경 여부를 먼저 확인한다.

## 2. PC마다 한 번 준비하기

1. `goapi.git`과 `nubo.git`을 같은 폴더에 나란히 둔다. WSL에서는 `/mnt/c`가 아닌 `~/github` 같은 리눅스 쪽 폴더를 쓴다.
2. `ssh`, `rsync`, `curl`, Docker(buildx 포함), Go, Node.js가 필요하다. Node 버전은 `package.json`의 `engines`를 따른다.
   WSL에서 Docker Desktop을 쓴다면 WSL 연동을 켠다.
3. 암호 입력 없이 접속되는지 확인한다. 배포 스크립트는 `BatchMode`를 쓰므로 암호나 호스트 키를 물으면 실패한다.
   ```bash
   ssh -o BatchMode=yes <user@host> true && echo OK
   docker buildx version
   ```
4. 사이트마다 설정 파일을 만든다. Git에 올라가지 않으므로 새 PC에는 없다. 기존 PC에서 복사하거나 제품 소유자에게 값을 묻는다.
   첫 사이트는 `.env.deploy`, 다음 사이트는 `.env.deploy.<site>`로 둔다.

   `goapi.git/.env.deploy`
   ```bash
   GOAPI_DEPLOY_HOST=user@example.com
   GOAPI_DEPLOY_DIR=/path/to/nubo
   GOAPI_TMUX_SESSION=nubo
   GOAPI_TMUX_WINDOW=backend
   GOAPI_DEPLOY_PORT=3006
   GOAPI_BASE_PATH=goapi
   ```
   `nubo.git/.env.deploy`
   ```bash
   NUBO_DEPLOY_HOST=user@example.com
   NUBO_DEPLOY_DIR=/path/to/nubo
   NUBO_TMUX_SESSION=nubo
   NUBO_TMUX_WINDOW=frontend
   NUBO_DEPLOY_PORT=3000
   ```
5. tmux 이름이 서버와 같은지 확인한다. 창 이름이 다르면 스크립트가 기존 프로세스를 멈추지 못한다.
   ```bash
   ssh <user@host> "tmux list-windows -a -F '#{session_name} #{window_name} #{pane_current_command}'"
   ```

## 3. 배포 전 확인

다른 PC에서 올린 커밋이 있을 수 있으므로 두 저장소를 모두 최신으로 맞춘다. 커밋하지 않은 변경이 있으면 멈추고 확인한다.

```bash
git status -sb
git pull --ff-only
```

- GOAPI: `go test ./...`, `go vet ./...`
- 웹: `npm ci`(의존성이 바뀌었거나 처음일 때), `npm run typecheck`, `npm run lint`, `npm test`

## 4. GOAPI 배포

`goapi.git`에서 실행한다. 한 번만 빌드하고, 첫 서버를 확인한 뒤 같은 결과물을 다음 서버로 보낸다.

```bash
./scripts/deploy-goapi.sh --env-file .env.deploy
./scripts/deploy-goapi.sh --env-file .env.deploy.<site> --skip-build
```

- `--skip-build`는 `dist/nubo-runtime`에 남은 파일을 그대로 보낸다. 방금 같은 커밋으로 빌드했을 때만 쓴다.
- 운영 바이너리는 `build-ubuntu22.sh`로만 만든다. 배포 스크립트가 이를 호출한다. `go build` 결과물을 올리지 않는다.
- 재시작하는 몇 초 동안 API가 끊긴다. 20초 안에 응답하지 않으면 `bin/goapi.prev`로 자동 복구한다.
- DB 구조가 바뀐 경우에만 `--install`을 붙이고, 그 전에 DB를 백업한다. 개발 PC에 사이트 백업 도구가 있으면 그것으로 DB와 업로드 폴더를 함께 받고, 모두 성공했을 때만 배포를 시작한다. 자동 복구는 DB를 되돌리지 않는다.
  `install` 자체가 실패하면 GOAPI가 멈춘 채 스크립트가 끝나므로 6번 방법으로 바로 복구한다.

## 5. 웹 배포

`nubo.git`에서 실행한다.

```bash
./scripts/deploy-frontend.sh --env-file .env.deploy
./scripts/deploy-frontend.sh --env-file .env.deploy.<site> --skip-build
```

- 서버 전용 스킨이 있어 `NUBO_DEPLOY_OVERLAY_PATHS`를 쓰는 사이트는 `--skip-build` 없이 따로 빌드한다.
- 응답하지 않으면 `.output-prev`로 자동 복구한다.

## 6. 배포 후 확인과 복구

스크립트가 `Deploy complete!`로 끝났어도 공개 주소를 확인한다. API는 모바일 앱도 함께 쓴다.

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<domain>/
curl -s -o /dev/null -w '%{http_code}\n' https://<domain>/goapi/ready
curl -s -o /dev/null -w '%{http_code}\n' https://<domain>/goapi/home/latest
```

- 첫 화면에 나온 `/upload/` 이미지 하나가 200으로 열리는지 본다.
- GOAPI를 배포했다면 로컬 `dist/nubo-runtime/bin/goapi`와 서버 `bin/goapi`의 `sha256sum`이 같은지 본다.
- 서버 tmux 창에 오류가 없는지 본다: `tmux capture-pane -pt <window_id> -S -40`

나중에 문제를 발견해 직전 버전으로 되돌릴 때는 서버에서 해당 tmux 창의 프로세스를 `Ctrl+C`로 멈춘 뒤 실행한다.

```bash
# GOAPI
mv bin/goapi bin/goapi.failed && mv bin/goapi.prev bin/goapi && ./bin/goapi

# 웹
mv .output .output-failed && mv .output-prev .output
NODE_ENV=production node --env-file=.env .output/server/index.mjs
```

직전 버전은 하나만 남는다. 같은 버전을 두 번 배포하면 `prev`도 새 버전이 된다.

## 7. 기록

`docs/PROJECT_STATUS.md`의 "배포" 항목을 새 버전, 날짜, 커밋으로 바꾸고 커밋·푸시한다. 직접 확인하지 못한 것은 "로그인해서 확인할 것"에 남긴다.

## 코딩 도구가 지킬 것

- 서버의 `.env`, DB, Nginx 설정, 다른 tmux 창은 배포 작업으로 바꾸지 않는다.
- 서버의 Git 상태가 뒤처져 있어도 정상이다. 빌드 결과물만 보내므로 서버에서 `git pull`이나 `git reset`을 하지 않는다.
- 첫 서버에서 실패하면 다음 서버로 넘어가지 않는다.
