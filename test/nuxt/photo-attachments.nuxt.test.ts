import { mountSuspended } from "@nuxt/test-utils/runtime"
import Document from "@tiptap/extension-document"
import Image from "@tiptap/extension-image"
import Paragraph from "@tiptap/extension-paragraph"
import Text from "@tiptap/extension-text"
import { Editor } from "@tiptap/vue-3"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ref } from "vue"
import NuboEditorImageBar from "../../app/components/editor/NuboEditorImageBar.vue"
import PhotoAttachments from "../../app/components/photo/PhotoAttachments.vue"
import { nuboEditorKey } from "../../app/providers/contexts/editor"
import { nuboWriteKey } from "../../app/providers/contexts/write"
import { useWriteProvider } from "../../app/providers/write"
import { newPhotoEdit } from "../../app/utils/photo"

const image = (name: string, type = "image/jpeg") => new File([name], name, { type })
const edit = newPhotoEdit({ width: 10, height: 10 })

describe("editing photos before they are attached", () => {
  beforeEach(() => {
    let count = 0
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:photo-${++count}`)
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
    useEditorStore().resetForm()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const mountList = async (files: File[]) => {
    let write!: ReturnType<typeof useWriteProvider>
    const wrapper = await mountSuspended(
      defineComponent({
        components: { PhotoAttachments },
        setup() {
          write = useWriteProvider()
          provide(nuboWriteKey, write)
        },
        template: "<div><PhotoAttachments /></div>",
      }),
    )
    write.changeFileList({ target: { files, value: "" } } as unknown as Event)
    await nextTick()
    return wrapper
  }

  it("shows the edit button only for photos that survive editing", async () => {
    const wrapper = await mountList([image("a.jpg"), image("b.gif", "image/gif"), image("c.pdf", "application/pdf")])
    const rows = wrapper.findAll("li").map((row) => row.text())
    expect(rows).toHaveLength(3)
    expect(rows[0]).toContain("편집")
    expect(rows[1]).not.toContain("편집")
    expect(rows[2]).not.toContain("편집")
  })

  it("replaces the photo in its place and remembers the original for the next edit", async () => {
    const first = image("a.jpg")
    const second = image("b.jpg")
    const wrapper = await mountList([first, second])
    const { photoRequest } = usePhotoEditor()
    const store = useEditorStore()
    const editButton = () => wrapper.findAll("li")[1]!.findAll("button").find((item) => item.text() === "편집")!

    await editButton().trigger("click")
    expect(toRaw(photoRequest.value!.source)).toBe(second)
    const edited = image("b.jpg")
    photoRequest.value!.finish({ file: edited, edit: { ...edit, zoom: 2 } })
    await vi.waitFor(() => expect(toRaw(store.attaches[1])).toBe(edited))
    expect(toRaw(store.attaches[0])).toBe(first)
    expect(store.previewEditorSelectedImages.map((item) => toRaw(item.file))).toEqual([first, edited])

    await nextTick()
    await editButton().trigger("click")
    expect(toRaw(photoRequest.value!.source)).toBe(second)
    expect(photoRequest.value?.previous?.zoom).toBe(2)
    photoRequest.value!.finish(null)
    await nextTick()
    expect(toRaw(store.attaches[1])).toBe(edited)
  })

  it("uploads an edited body photo and changes only its address", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(new Blob(["x"], { type: "image/webp" }))))
    const editor = new Editor({
      extensions: [Document, Paragraph, Text, Image],
      content: '<p>one</p><img src="/upload/a.webp" alt="키보드"><p>two</p><img src="/upload/b.webp">',
    })
    const uploadContentImages = vi.fn(async () => ["/upload/new.webp"])
    const mountBar = (src: string) =>
      mountSuspended(NuboEditorImageBar, {
        props: { editor, src, alt: "키보드", width: null, align: null } as never,
        global: { provide: { [nuboEditorKey as symbol]: { isUploading: ref(false), uploadContentImages } } },
      })
    const wrapper = await mountBar("/upload/a.webp")
    await wrapper.get('[aria-label="사진 편집"]').trigger("click")
    const { photoRequest } = usePhotoEditor()
    await vi.waitFor(() => expect(photoRequest.value?.source.name).toBe("a.webp"))
    photoRequest.value!.finish({ file: image("a.jpg"), edit })
    await vi.waitFor(() => expect(editor.getHTML()).toContain("/upload/new.webp"))
    expect(editor.getHTML()).toContain('alt="키보드"')
    expect(editor.getHTML()).toContain("/upload/b.webp")
    expect(editor.getHTML()).not.toContain("/upload/a.webp")

    const outside = await mountBar("https://example.com/a.jpg")
    expect(outside.find('[aria-label="사진 편집"]').exists()).toBe(false)
    editor.destroy()
  })
})
