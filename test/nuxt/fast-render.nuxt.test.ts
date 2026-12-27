import { readFileSync } from "node:fs"
import { HeartIcon } from "lucide-vue-next"
import { describe, expect, it } from "vitest"
import { createTextVNode, h, withCtx, type Component, type VNode } from "vue"
import { renderToString } from "vue/server-renderer"
import { Avatar, AvatarFallback, AvatarImage } from "../../app/components/ui/avatar"
import { Button } from "../../app/components/ui/button"
import * as table from "../../app/components/ui/table"
import { renderFast } from "../../app/ssr/fastRender"

const slot = (...nodes: VNode[]) => ({ default: withCtx(() => nodes), _: 1 }) as never
const text = (value: string) => slot(createTextVNode(value))
const sorted = (html: string) =>
  html.replaceAll(' style=""', "").replace(/<([a-z][\w-]*)((?: [^\s=>]+(?:="[^"]*")?)*)>/g, (_, tag, attrs) => `<${tag} ${(attrs.match(/[^\s=]+(?:="[^"]*")?/g) ?? []).sort().join(" ")}>`)

const never = () => { throw new Error("Vue로 그리면 안 된다") }
const join = async (part: unknown): Promise<string> => {
  const value = await part
  return Array.isArray(value) ? (await Promise.all(value.map(join))).join("") : String(value)
}
const fast = async (vnode: VNode, render: () => unknown[] = never) => {
  const buffer = renderFast(vnode, null, undefined, render as never)
  return buffer && join(buffer)
}

const buttons: [string, Record<string, unknown>][] = [
  ["기본", {}],
  ["꾸밈", { variant: "ghost", size: "icon-sm", class: "size-7 p-0", title: "닫기 \"X\"", onClick: () => {} }],
  ["막힘", { variant: "outline", disabled: true, style: { width: "3px" } }],
  ["막히지 않음", { disabled: false, "aria-pressed": false, type: "submit" }],
  ["다른 태그", { as: "span", variant: "link", "data-v-1": "" }],
]

describe("fast server rendering", () => {
  it.each(buttons)("writes the same button as Vue: %s", async (_, props) => {
    const make = () => h(Button as Component, props, text("누르기 <b>"))
    expect(sorted((await fast(make()))!)).toBe(sorted(await renderToString(make())))
  })

  it.each(["TableHeader", "TableBody", "TableRow", "TableHead", "TableCell"] as const)("writes the same %s as Vue", async (name) => {
    for (const props of [{}, { class: "hidden p-4 text-center", colspan: 3, id: "a\"b" }, { class: ["w-4", { hidden: true }] }]) {
      const make = () => h(table[name] as Component, props, text("칸 <b>"))
      expect(sorted((await fast(make()))!)).toBe(sorted(await renderToString(make())))
    }
  })

  it("writes the same avatar as Vue", async () => {
    const image = () => h(AvatarImage as Component, { src: "/upload/a.webp", alt: "나" })
    const fallback = () => h(AvatarFallback as Component, { class: "text-xs" }, text("나"))
    const vue = await renderToString(h(Avatar as Component, { class: "size-10" }, slot(image(), fallback())))
    const root = await fast(h(Avatar as Component, { class: "size-10" }, text("안쪽")))
    expect(sorted(root!.replace("안쪽", `${await fast(image())}${await fast(fallback())}`))).toBe(sorted(vue))
  })

  it("never hands a part of a fast avatar back to Vue", async () => {
    expect(await fast(h(AvatarFallback as Component, {}, { default: () => "손으로 쓴 슬롯" }))).toBe("<!---->")
    expect(await fast(h(AvatarImage as Component, { asChild: true }))).toBe("<!---->")
  })

  it("draws an icon once and reuses it only for the same values", async () => {
    const html = await renderToString(h(HeartIcon, { class: "size-4" }))
    let drawn = 0
    const draw = (props: Record<string, unknown>) => fast(h(HeartIcon, props), () => [drawn++ ? "다른 아이콘" : html])
    expect(await draw({ class: "size-4" })).toBe(html)
    expect(await draw({ class: "size-4" })).toBe(html)
    expect(drawn).toBe(1)
    expect(await draw({ class: "size-5" })).toBe("다른 아이콘")
  })

  it("leaves uses it cannot reproduce to Vue", async () => {
    expect(await fast(h(Button as Component, { as: "script" }, text("a")))).toBeUndefined()
    expect(await fast(h(Button as Component, { as: "a", disabled: true }, text("a")))).toBeUndefined()
    expect(await fast(h(Button as Component, {}, { default: () => "손으로 쓴 슬롯" }))).toBeUndefined()
    expect(await fast(h({ render: () => h("p") }))).toBeUndefined()
  })

  it("finds the place to hook into in the installed Vue", () => {
    const source = readFileSync("node_modules/@vue/server-renderer/dist/server-renderer.esm-bundler.js", "utf8")
    expect(source).toContain("function renderComponentVNode(vnode, parentComponent = null, slotScopeId) {")
  })
})
