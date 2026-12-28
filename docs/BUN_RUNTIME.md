# 웹 서버를 Bun으로 실행하기

NUBO의 웹 서버는 Node.js로 실행하는 것이 기본이고, 모든 기능이 Node.js에서 동작한다. 서버가 지원하면 같은 빌드를 [Bun](https://bun.sh)으로 실행할 수 있다. 화면을 그릴 때 드는 CPU가 줄어 회원이 많은 사이트에 도움이 된다. GOAPI, DB, `.env`는 그대로 쓴다.

## 쓸 수 있는 서버인지 확인하기

Bun은 SSE4.2를 지원하는 x86-64 CPU가 필요하다. 일부 가상 서버는 실제 CPU가 지원해도 이 기능을 숨긴다.

```bash
grep -m1 -ow sse4_2 /proc/cpuinfo   # sse4_2가 나와야 한다. 아무것도 나오지 않으면 Node.js를 쓴다.
bun --version                       # "Illegal instruction"이 나오면 Node.js를 쓴다.
```

NUBO는 Bun 1.5.0으로 확인했다.

## 직접 실행하는 사이트

```bash
NODE_ENV=production bun --no-env-file .output/server/start.mjs .env
```

`npm run start:bun`도 같다. `--no-env-file`을 빼면 실행되지 않는다. Bun이 환경 파일을 스스로 읽으면 값 안의 `$`를 변수로 바꿔 비밀번호가 달라지기 때문에, `start.mjs`가 Node.js와 같은 방식으로 읽는다.

`scripts/deploy-frontend.sh`를 쓴다면 `--runtime bun`이나 `NUBO_DEPLOY_RUNTIME=bun`을 적는다. 서버에서 Bun이 실행되지 않으면 Node.js로 시작한다.

## `nubo` 명령으로 설치한 사이트

서비스 파일은 고치지 않고 덧붙이는 설정만 만든다. 그래야 `nubo update`가 계속 동작한다. Bun은 홈 폴더가 아니라 `/usr/local/bin/bun`처럼 서비스가 읽을 수 있는 곳에 둔다.

`/etc/systemd/system/nubo-web.service.d/bun.conf`:

```ini
[Service]
ExecStart=
ExecStart=/usr/local/bin/bun --no-env-file /opt/nubo/current/web/.output/server/start.mjs /etc/nubo/nubo.env
```

```bash
sudo systemctl daemon-reload
sudo systemctl restart nubo-web.service
curl -s http://127.0.0.1:3000/ready
```

## Node.js로 돌아가기

`bun.conf`를 지우고 `daemon-reload`와 `restart`를 다시 실행한다. 직접 실행하는 사이트는 원래 명령으로 다시 시작하면 된다. 자료나 설정을 옮길 필요는 없다.
