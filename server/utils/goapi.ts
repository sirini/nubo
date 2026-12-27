import { Agent, request } from "node:http"
import { Agent as SecureAgent, request as secureRequest } from "node:https"

const options = { keepAlive: true, maxSockets: 64, keepAliveMsecs: 5000 }
const agent = new Agent(options)
const secureAgent = new SecureAgent(options)

/**
 * GOAPI에서 JSON을 글자 그대로 읽는다.
 * 같은 서버 안의 짧은 요청이므로 압축 없이 연결을 재사용한다. fetch보다 훨씬 가볍다.
 */
export const getJson = (url: string, headers: Record<string, string>, timeout = 30_000) => send("GET", url, headers, timeout)

export const postJson = (url: string, headers: Record<string, string>, body: unknown, timeout: number) =>
  send("POST", url, { ...headers, "content-type": "application/json" }, timeout, JSON.stringify(body))

// Bun에서는 내장 fetch가 node:http보다 가볍다. 이미 압축 없이 받으므로 읽는 방법만 다르다.
const sendWithFetch = async (method: string, url: string, headers: Record<string, string>, timeout: number, body?: string) => {
  const response = await fetch(url, {
    method,
    headers: { accept: "application/json", "accept-encoding": "identity", ...headers },
    body,
    redirect: "manual",
    signal: AbortSignal.timeout(timeout),
  })
  return { status: response.status, body: await response.text() }
}

const send = (method: string, url: string, headers: Record<string, string>, timeout: number, body?: string) =>
  process.versions.bun ? sendWithFetch(method, url, headers, timeout, body) : new Promise<{ status: number; body: string }>((resolve, reject) => {
    const secure = url.startsWith("https:")
    const outgoing = (secure ? secureRequest : request)(
      url,
      { method, agent: secure ? secureAgent : agent, headers: { accept: "application/json", ...(body ? { "content-length": String(Buffer.byteLength(body)) } : {}), ...headers }, timeout },
      (response) => {
        const chunks: Buffer[] = []
        response.on("data", (chunk: Buffer) => chunks.push(chunk))
        response.on("end", () => resolve({ status: response.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8") }))
        response.on("error", reject)
      },
    )
    outgoing.on("timeout", () => outgoing.destroy(new Error("GOAPI request timed out")))
    outgoing.on("error", reject)
    outgoing.end(body)
  })
