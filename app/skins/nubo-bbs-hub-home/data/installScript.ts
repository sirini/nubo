import type { Beat, FrameLine, SimStep, Tone } from "../lib/installSim"

// 설치 연습 화면의 대본. 명령과 순서는 docs/GETTING_STARTED.md를, NUBO 도구의 출력은 tools/nubo와 GOAPI의 실제 문구를 따른다.
// 주소와 계정은 문서용 값만 쓴다(203.0.113.0/24, example.com).

export const STEP_IDS = ["connect", "packages", "database", "source", "setup", "backend", "build", "run", "domain", "open"] as const
export type StepId = (typeof STEP_IDS)[number]
export type InstallStep = SimStep & { id: StepId }

export const SERVER_IP = "203.0.113.10"
export const SITE_HOST = "community.example.com"
export const SITE_URL = `https://${SITE_HOST}`
export const REPOSITORY_GIT = "https://github.com/sirini/nubo.git"
const HOME = "/home/ubuntu/nubo"
const AT_HOME = "ubuntu@nubo-vm:~$ "
const AT_NUBO = "ubuntu@nubo-vm:~/nubo$ "

export type ScriptTexts = {
  // 내 PC의 터미널에 보이는 줄 머리
  localPrompt: string
  localWhere: string
  // 설치 마법사에 적는 사이트 이름
  siteName: string
  // DB 계정의 비밀번호 자리에 적는 말
  password: string
  // 길어서 줄인 출력을 대신하는 한 줄
  cutPackages: string
  cutNode: string
  cutClone: string
  cutNpm: string
  cutBuild: string
  cutCertbot: string
}

export const DB_SQL = (password: string) => [
  "CREATE DATABASE nubo CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;",
  `CREATE USER 'nubo'@'localhost' IDENTIFIED BY '${password}';`,
  "GRANT ALL PRIVILEGES ON nubo.* TO 'nubo'@'localhost';",
  "FLUSH PRIVILEGES;",
]

// deploy/nginx/nubo.conf.in의 빈칸을 연습용 값으로 채운 것. HTTPS 줄은 certbot이 더한다.
export const nginxConfig = () => `server {
    listen 80;
    listen [::]:80;
    server_name ${SITE_HOST};

    client_max_body_size 100m;

    location = /upload {
        return 301 /upload/;
    }

    location /upload/ {
        alias ${HOME}/upload/;
        autoindex off;
        # 업로드 파일이 사이트 권한으로 실행되지 않게 한다.
        add_header X-Content-Type-Options "nosniff" always;
        add_header Content-Security-Policy "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox" always;
    }

    location = /goapi {
        return 301 /goapi/;
    }

    location /goapi/ {
        proxy_pass http://127.0.0.1:3006;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`

const out = (text: string, tone?: Tone, wait?: number): Beat => ({ kind: "out", text, tone, wait })
const cmd = (prompt: string, text: string, note?: string): Beat => ({ kind: "in", prompt, text, note })
const chord = (text: string, note?: string): Beat => ({ kind: "in", text, chord: true, note })
const field = (name: string, text: string, extra: { mask?: "dots"; note?: string; preset?: string } = {}): Beat => ({ kind: "in", field: name, text, ...extra })

// tools/nubo/setup.go의 화면과 같은 차례다. 실제 도구는 문구를 한국어로만 보여 준다.
const WIZARD_FOOT: FrameLine[] = [{ text: "" }, { text: "tab 이동  enter 다음/확정  esc 이전/취소", tone: "dim" }]
const wizard = (page: number, lines: FrameLine[]): Beat => ({
  kind: "frame",
  wait: 260,
  lines: [{ logo: true }, { text: "" }, { text: `● NUBO v2 설치 마법사  [${page}/5]`, tone: "accent" }, { text: "" }, ...lines, ...WIZARD_FOOT],
})
const ask = (label: string, name: string, extra: Partial<FrameLine> = {}): FrameLine[] => [
  { text: label, tone: "dim" },
  { field: name, prompt: "> ", ...extra },
  { text: "" },
]

export const buildInstallScript = (version: string, texts: ScriptTexts): InstallStep[] => {
  const sql = DB_SQL(texts.password)
  const doctor: Beat[] = [
    out(`● NUBO Doctor  ${HOME}`, "accent"),
    out(""),
    { kind: "out", text: "", cols: ["✓ Node.js", "v24.15.0"] },
    { kind: "out", text: "", cols: ["✓ GOAPI Runtime", `bin/goapi 준비됨 (runtime ${version})`] },
    { kind: "out", text: "", cols: ["✓ .env 설정 권한", "안전함 (0600)"] },
    { kind: "out", text: "", cols: ["✓ Web 프로덕션 빌드", ".output/server/index.mjs 존재"] },
  ]

  const steps: Record<StepId, Omit<SimStep, "id">> = {
    connect: {
      where: texts.localWhere,
      commands: [`ssh ubuntu@${SERVER_IP}`],
      beats: [
        cmd(texts.localPrompt, `ssh ubuntu@${SERVER_IP}`, "ssh"),
        out(`The authenticity of host '${SERVER_IP} (${SERVER_IP})' can't be established.`, "dim", 500),
        out("ED25519 key fingerprint is SHA256:Ex4mpLeF1ngerPr1ntForThisPract1ceScreenOnly0.", "dim"),
        cmd("Are you sure you want to continue connecting (yes/no/[fingerprint])? ", "yes", "sshYes"),
        out(`Warning: Permanently added '${SERVER_IP}' (ED25519) to the list of known hosts.`, "dim"),
        { kind: "in", prompt: `ubuntu@${SERVER_IP}'s password: `, text: "••••••••••", mask: "silent", note: "sshPassword" },
        out("Welcome to Ubuntu 24.04 LTS (GNU/Linux x86_64)", "plain", 600),
        out(""),
      ],
    },
    packages: {
      where: "ubuntu@nubo-vm: ~",
      commands: [
        "sudo apt update\nsudo apt install -y git curl mysql-server nginx",
        "curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -\nsudo apt install -y nodejs\nnode -v",
      ],
      beats: [
        cmd(AT_HOME, "sudo apt update", "aptUpdate"),
        out("Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease", "dim", 300),
        out("Reading package lists... Done", "dim", 300),
        cmd(AT_HOME, "sudo apt install -y git curl mysql-server nginx", "aptInstall"),
        out("Reading package lists... Done", "dim", 300),
        out(texts.cutPackages, "dim", 500),
        out("Setting up mysql-server (8.0) ...", "plain", 400),
        out("Setting up nginx (1.24) ...", "plain", 300),
        cmd(AT_HOME, "curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -", "nodeSource"),
        out(texts.cutNode, "dim", 600),
        cmd(AT_HOME, "sudo apt install -y nodejs", "nodeInstall"),
        out("Setting up nodejs (24.15.0) ...", "plain", 500),
        cmd(AT_HOME, "node -v", "nodeVersion"),
        out("v24.15.0"),
      ],
    },
    database: {
      where: "ubuntu@nubo-vm: ~",
      commands: ["sudo mysql", sql.join("\n")],
      beats: [
        cmd(AT_HOME, "sudo mysql", "mysqlOpen"),
        out("Welcome to the MySQL monitor.  Commands end with ; or \\g.", "dim", 400),
        out("Server version: 8.0 (Ubuntu)", "dim"),
        out(""),
        cmd("mysql> ", sql[0]!, "sqlDatabase"),
        out("Query OK, 1 row affected (0.01 sec)", "plain", 300),
        out(""),
        cmd("mysql> ", sql[1]!, "sqlUser"),
        out("Query OK, 0 rows affected (0.02 sec)", "plain", 300),
        out(""),
        cmd("mysql> ", sql[2]!, "sqlGrant"),
        out("Query OK, 0 rows affected (0.01 sec)", "plain", 300),
        out(""),
        cmd("mysql> ", sql[3]!, "sqlFlush"),
        out("Query OK, 0 rows affected (0.00 sec)", "plain", 300),
        out(""),
        cmd("mysql> ", "exit", "mysqlExit"),
        out("Bye"),
      ],
    },
    source: {
      where: "ubuntu@nubo-vm: ~",
      commands: [`git clone ${REPOSITORY_GIT}\ncd nubo`],
      beats: [
        cmd(AT_HOME, `git clone ${REPOSITORY_GIT}`, "gitClone"),
        out("Cloning into 'nubo'...", "plain", 400),
        out(texts.cutClone, "dim", 700),
        out("Resolving deltas: 100%, done.", "plain", 300),
        cmd(AT_HOME, "cd nubo", "cdNubo"),
      ],
    },
    setup: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: ["./bin/nubo setup"],
      beats: [
        cmd(AT_NUBO, "./bin/nubo setup", "setupRun"),
        out(`NUBO ${version} CLI를 처음 준비합니다...`, "plain", 500),
        out("✓ CLI 준비 완료: .nubo/bin/nubo", "plain", 700),
        wizard(1, [
          { text: "1. 커뮤니티 기본 정보", tone: "head" },
          { text: "" },
          ...ask("사이트 이름", "title", { placeholder: "커뮤니티 이름 (예: NUBO)" }),
          ...ask("접속 도메인", "domain", { placeholder: SITE_URL }),
          { text: "기본 언어: 한국어 (ko)  (Ctrl+L 전환)", tone: "dim" },
        ]),
        field("title", texts.siteName, { note: "wizTitle" }),
        field("domain", SITE_URL, { note: "wizDomain" }),
        wizard(2, [
          { text: "2. 최초 관리자 계정", tone: "head" },
          { text: "JWT·Sync 보안 키는 암호학적으로 안전한 난수로 자동 생성됩니다.", tone: "dim" },
          { text: "" },
          ...ask("관리자 이메일", "email", { placeholder: "admin@example.com" }),
          ...ask("관리자 비밀번호 (8자 이상)", "adminPass", { placeholder: "8자 이상의 관리자 비밀번호" }).slice(0, 2),
        ]),
        field("email", "admin@example.com", { note: "wizEmail" }),
        field("adminPass", "••••••••••••", { mask: "dots", note: "wizAdminPass" }),
        wizard(3, [
          { text: "3. MySQL / MariaDB 연결", tone: "head" },
          { text: "" },
          ...ask("DB 호스트", "dbHost", { preset: "localhost" }),
          ...ask("DB 포트", "dbPort", { preset: "3306" }),
          ...ask("DB 이름", "dbName", { preset: "nubo" }),
          ...ask("DB 사용자", "dbUser", { preset: "nubo" }),
          ...ask("DB 비밀번호", "dbPass", { placeholder: "DB 비밀번호" }).slice(0, 2),
        ]),
        field("dbHost", "", { preset: "localhost", note: "wizDbDefault" }),
        field("dbPort", "", { preset: "3306", note: "wizDbDefault" }),
        field("dbName", "", { preset: "nubo", note: "wizDbDefault" }),
        field("dbUser", "", { preset: "nubo", note: "wizDbDefault" }),
        field("dbPass", "••••••••••••", { mask: "dots", note: "wizDbPass" }),
        wizard(4, [
          { text: "4. AI 글쓰기 어시스턴트 (선택)", tone: "head" },
          { text: "" },
          { field: "ai", prompt: "› ", preset: "나중에 설정 (AI 끄기)" },
          { text: "    언제든 관리자 콘솔에서 AI 글쓰기 어시스턴트를 켤 수 있습니다.", tone: "dim" },
          { text: "  OpenAI API (저비용 luna 추천)" },
          { text: "    월별 USD 예산 상한과 포인트 순환 정책으로 요금을 안전하게 통제합니다.", tone: "dim" },
          { text: "  사내 OpenAI 호환 API" },
          { text: "    Ollama · vLLM · 사내 게이트웨이에 연결해 예산 제한 없이 사용합니다.", tone: "dim" },
        ]),
        field("ai", "", { preset: "나중에 설정 (AI 끄기)", note: "wizAi" }),
        wizard(5, [
          { text: "5. 설정 요약 확인", tone: "head" },
          { text: "" },
          { text: `  사이트:   ${texts.siteName} (${SITE_URL} · ko)` },
          { text: "  관리자:   admin@example.com" },
          { text: "  DB:       nubo@localhost:3306/nubo (nubo_*)" },
          { text: "  AI 모드:  off (gpt-6-luna)" },
          { text: "" },
          { text: ".env 및 .env.goapi 파일을 0600 권한으로 안전하게 생성합니다.", tone: "dim" },
          { field: "confirm", prompt: "" },
        ]),
        field("confirm", "", { note: "wizConfirm" }),
        { kind: "frame", lines: [], wait: 300 },
        out("✓ NUBO v2 초기 설정을 완료했습니다.", "ok", 300),
        out(`  • ${HOME}/.env`),
        out(`  • ${HOME}/.env.goapi`),
        out(""),
        out("다음 단계", "head"),
        out("  1) ./bin/nubo download   # 공식 GOAPI & libvips 준비"),
        out("  2) NUBO_ENV_FILE=.env.goapi ./bin/goapi install   # DB 테이블 및 관리자 계정 초기화"),
        out("  3) npm ci && npm run build && ./bin/nubo doctor   # 빌드 및 최종 상태 점검"),
      ],
    },
    backend: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: ["./bin/nubo download\nNUBO_ENV_FILE=.env.goapi ./bin/goapi install"],
      beats: [
        cmd(AT_NUBO, "./bin/nubo download", "download"),
        out("● NUBO Runtime", "accent", 300),
        out(""),
        out("✓ 릴리스 계약 확인  완료", "plain", 500),
        out("✓ 공식 runtime 다운로드  완료", "plain", 1100),
        out("✓ runtime 내부 검증  완료", "plain", 500),
        out("✓ 작업 공간에 원자적 배치  완료", "plain", 400),
        out(""),
        out("✓ NUBO runtime 준비 완료", "ok", 300),
        out(`  NUBO ${version} · API contract v1`),
        out("  DB migration 필요 · 외부 백업 뒤 ./bin/goapi install", "warn"),
        out(`  ${HOME}/bin/goapi`),
        out(`  ${HOME}/lib`),
        out(""),
        out("NUBO가 자동으로 하지 않은 작업", "head"),
        out("  1. 데이터베이스·업로드 외부 백업 확인"),
        out("  2. ./bin/goapi install"),
        out("  3. npm run build"),
        out("  4. 사용 중인 tmux 또는 PM2 방식으로 프로세스 재시작"),
        cmd(AT_NUBO, "NUBO_ENV_FILE=.env.goapi ./bin/goapi install", "goapiInstall"),
        out("2027/01/04 10:42:07 ✅ Database installation completed", "plain", 1200),
      ],
    },
    build: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: ["npm ci\nnpm run build\n./bin/nubo doctor"],
      beats: [
        cmd(AT_NUBO, "npm ci", "npmCi"),
        out(texts.cutNpm, "dim", 1000),
        cmd(AT_NUBO, "npm run build", "npmBuild"),
        out("> build", "dim", 300),
        out("> nuxt build", "dim"),
        out(""),
        out("Building Nuxt for production...", "plain", 400),
        out(texts.cutBuild, "dim", 1200),
        out("◆ Build complete in 96.4s", "ok", 500),
        cmd(AT_NUBO, "./bin/nubo doctor", "doctor"),
        ...doctor,
      ],
    },
    run: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: ["tmux new -s nubo", "NUBO_ENV_FILE=.env.goapi ./bin/goapi", "npm start", "./bin/nubo doctor --live"],
      beats: [
        cmd(AT_NUBO, "tmux new -s nubo", "tmuxNew"),
        out("[nubo] 0:bash*", "bar", 400),
        cmd(AT_NUBO, "NUBO_ENV_FILE=.env.goapi ./bin/goapi", "goapiRun"),
        out("2027/01/04 10:51:20 ⚙️ Goapi base: goapi", "plain", 400),
        out(`2027/01/04 10:51:20 ⚙️ Domain: ${SITE_URL}`),
        out(`2027/01/04 10:51:20 ⚙️ Title: ${texts.siteName}`),
        out("2027/01/04 10:51:20 ⚙️ Listen: 127.0.0.1:3006"),
        out(`2027/01/04 10:51:20 🚀 GOAPI for NUBO ${version} is running on 127.0.0.1:3006`, "ok"),
        chord("Ctrl+B  C", "tmuxWindow"),
        out("[nubo] 0:goapi- 1:bash*", "bar", 300),
        cmd(AT_NUBO, "npm start", "npmStart"),
        out("> start", "dim", 300),
        out("> NODE_ENV=production node --env-file=.env .output/server/index.mjs", "dim"),
        out("Listening on http://127.0.0.1:3000", "ok", 700),
        chord("Ctrl+B  D", "tmuxDetach"),
        out("[detached (from session nubo)]", "plain", 300),
        cmd(AT_NUBO, "./bin/nubo doctor --live", "doctorLive"),
        ...doctor,
        { kind: "out", text: "", cols: ["✓ GOAPI /ready", "HTTP 200"] },
        { kind: "out", text: "", cols: ["✓ Web /health", "HTTP 200"] },
      ],
    },
    domain: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: [
        "sudo nano /etc/nginx/sites-available/nubo",
        "sudo ln -s /etc/nginx/sites-available/nubo /etc/nginx/sites-enabled/\nsudo nginx -t\nsudo systemctl reload nginx",
        `sudo apt install -y certbot python3-certbot-nginx\nsudo certbot --nginx -d ${SITE_HOST}`,
      ],
      beats: [
        cmd(AT_NUBO, "sudo nano /etc/nginx/sites-available/nubo", "nano"),
        {
          kind: "frame",
          wait: 300,
          lines: [
            { text: "  GNU nano            /etc/nginx/sites-available/nubo", tone: "bar" },
            { field: "config", prompt: "" },
            { text: "" },
            { text: "^O 저장    ^X 나가기", tone: "bar" },
          ],
        },
        { kind: "in", field: "config", text: nginxConfig(), paste: true, note: "nanoPaste" },
        chord("Ctrl+O  Enter", "nanoSave"),
        chord("Ctrl+X", "nanoExit"),
        { kind: "frame", lines: [], wait: 200 },
        cmd(AT_NUBO, "sudo ln -s /etc/nginx/sites-available/nubo /etc/nginx/sites-enabled/", "nginxLink"),
        cmd(AT_NUBO, "sudo nginx -t", "nginxTest"),
        out("nginx: the configuration file /etc/nginx/nginx.conf syntax is ok", "plain", 300),
        out("nginx: configuration file /etc/nginx/nginx.conf test is successful"),
        cmd(AT_NUBO, "sudo systemctl reload nginx", "nginxReload"),
        cmd(AT_NUBO, "sudo apt install -y certbot python3-certbot-nginx", "certbotInstall"),
        out(texts.cutCertbot, "dim", 700),
        cmd(AT_NUBO, `sudo certbot --nginx -d ${SITE_HOST}`, "certbot"),
        out("Successfully received certificate.", "plain", 1200),
        out(`Successfully deployed certificate for ${SITE_HOST} to /etc/nginx/sites-enabled/nubo`),
        out(`Congratulations! You have successfully enabled HTTPS on ${SITE_URL}`, "ok"),
      ],
    },
    open: {
      where: "ubuntu@nubo-vm: ~/nubo",
      commands: [`curl -I ${SITE_URL}`],
      beats: [
        cmd(AT_NUBO, `curl -I ${SITE_URL}`, "curl"),
        out("HTTP/2 200", "ok", 500),
        out("server: nginx"),
        out("content-type: text/html;charset=utf-8"),
      ],
    },
  }

  return STEP_IDS.map((id) => ({ id, ...steps[id] }))
}
