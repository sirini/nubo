// 빌드할 때 .output/server/start.mjs로 복사된다. Node와 Bun이 환경 파일을 똑같이 읽게 하는 시작 파일이다.
//   NODE_ENV=production node .output/server/start.mjs .env
//   NODE_ENV=production bun --no-env-file .output/server/start.mjs .env
// Bun이 스스로 읽으면 값 안의 $를 변수로 바꿔 비밀번호가 달라진다. 그래서 읽지 못하게 하고 여기서 읽는다.
if (process.versions.bun && !process.execArgv.includes("--no-env-file")) {
  console.error("Bun으로 실행할 때는 --no-env-file을 함께 적어야 합니다: bun --no-env-file .output/server/start.mjs .env")
  process.exit(1)
}

if (process.argv[2]) process.loadEnvFile(process.argv[2])
await import("./index.mjs")
