import { mountSuspended } from "@nuxt/test-utils/runtime"
import type { Editor } from "@tiptap/vue-3"
import { afterEach, describe, expect, it } from "vitest"
import { nextTick, ref, shallowRef } from "vue"
import NuboTiptapEditor from "../../app/components/editor/NuboTiptapEditor.vue"
import { nuboEditorKey, type NuboEditorContext } from "../../app/providers/contexts/editor"
import { BOARD_CONFIG } from "../../app/types/board"

const createEditorContext = (editorRef: ReturnType<typeof shallowRef<Editor | null>>) =>
  ({
    headingStyle: ref("0"),
    isUploading: ref(false),
    isBold: ref(false),
    isItalic: ref(false),
    isStrike: ref(false),
    isBlockquote: ref(false),
    isCode: ref(false),
    isCodeBlock: ref(false),
    isAddLinkDialog: ref(false),
    isImageUploadDialog: ref(false),
    bindEditor: (value: Editor | null) => {
      editorRef.value = value
    },
    setHeadingStyle: (value: string) => {
      if (value === "0") editorRef.value?.chain().focus().setParagraph().run()
      else editorRef.value?.chain().focus().setHeading({ level: Number(value) as 1 | 2 | 3 | 4 }).run()
    },
    toggleBold: () => editorRef.value?.chain().focus().toggleBold().run(),
    toggleItalic: () => editorRef.value?.chain().focus().toggleItalic().run(),
    toggleStrike: () => editorRef.value?.chain().focus().toggleStrike().run(),
    toggleBlockquote: () => editorRef.value?.chain().focus().toggleBlockquote().run(),
    toggleCode: () => editorRef.value?.chain().focus().toggleCode().run(),
    toggleCodeBlock: () => editorRef.value?.chain().focus().toggleCodeBlock().run(),
    undo: () => editorRef.value?.chain().focus().undo().run(),
    redo: () => editorRef.value?.chain().focus().redo().run(),
    getAttr: () => ({}),
    selectTextColor: () => {},
  }) as unknown as NuboEditorContext

describe("modern NuboTiptapEditor toolbar", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  it("renders a sticky post toolbar, toggles lists and highlight, and shows status metrics", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: { modelValue: "<p>Hello NUBO world</p>", config: BOARD_CONFIG, profile: "post" },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorImageDialog: true,
          NuboEditorLinkDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    expect(wrapper.html()).toContain("sticky top-14")
    expect(wrapper.text()).toContain("16자")
    expect(wrapper.text()).toContain("3단어")

    await wrapper.get('[aria-label="글머리 기호 목록"]').trigger("click")
    await nextTick()
    expect(editor.value?.getHTML()).toContain("<ul>")

    await wrapper.get('[aria-label="번호 매기기 목록"]').trigger("click")
    await nextTick()
    expect(editor.value?.getHTML()).toContain("<ol>")

    await wrapper.get('[aria-label="구분선 삽입"]').trigger("click")
    await nextTick()
    expect(editor.value?.getHTML()).toContain("<hr>")

    wrapper.unmount()
  })

  it("reveals the contextual table bar when inside a table and adds rows and columns cleanly", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: { modelValue: "<p>Start</p>", config: BOARD_CONFIG, profile: "post" },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorImageDialog: true,
          NuboEditorLinkDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    expect(wrapper.find('[aria-label="표 편집 도구"]').exists()).toBe(false)

    editor.value?.chain().focus().insertTable({ rows: 2, cols: 2, withHeaderRow: true }).run()
    await nextTick()

    expect(wrapper.find('[aria-label="표 편집 도구"]').exists()).toBe(true)
    const initialRows = (editor.value?.getHTML().match(/<tr/g) || []).length
    const initialCells = (editor.value?.getHTML().match(/<t[dh]/g) || []).length

    await wrapper.get('[aria-label="아래에 행 추가"]').trigger("click")
    await nextTick()
    expect((editor.value?.getHTML().match(/<tr/g) || []).length).toBe(initialRows + 1)

    await wrapper.get('[aria-label="오른쪽에 열 추가"]').trigger("click")
    await nextTick()
    expect((editor.value?.getHTML().match(/<t[dh]/g) || []).length).toBeGreaterThan(initialCells + 2)

    wrapper.unmount()
  })

  it("reveals the contextual image bar and updates width and alignment attributes", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: {
        modelValue: '<p>Before</p><img src="https://example.com/photo.jpg" alt="photo">',
        config: BOARD_CONFIG,
        profile: "post",
      },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorImageDialog: true,
          NuboEditorLinkDialog: true,
          NuboEditorYoutubeDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    const imgPos = editor.value?.state.doc.content.size
      ? (() => {
          let found = -1
          editor.value?.state.doc.descendants((node, pos) => {
            if (node.type.name === "image" && found === -1) found = pos
          })
          return found
        })()
      : -1
    expect(imgPos).toBeGreaterThanOrEqual(0)
    editor.value?.commands.setNodeSelection(imgPos)
    await nextTick()

    expect(wrapper.find('[aria-label="이미지 편집 도구"]').exists()).toBe(true)

    await wrapper.get('[aria-label="이미지 너비 50%"]').trigger("click")
    await nextTick()
    expect(editor.value?.getHTML()).toContain("width: 50%")

    await wrapper.get('[aria-label="이미지 가운데 정렬"]').trigger("click")
    await nextTick()
    expect(editor.value?.getHTML()).toContain('data-align="center"')

    wrapper.unmount()
  })

  it("reveals the Shiki code snippet bar inside a code block and updates language", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: {
        modelValue: "<p>const x = 1</p>",
        config: BOARD_CONFIG,
        profile: "post",
      },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorImageDialog: true,
          NuboEditorLinkDialog: true,
          NuboEditorYoutubeDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    expect(wrapper.find('[aria-label="코드 블록 편집 도구"]').exists()).toBe(false)

    editor.value?.chain().focus().toggleCodeBlock().run()
    await nextTick()

    expect(wrapper.find('[aria-label="코드 블록 편집 도구"]').exists()).toBe(true)
    expect(wrapper.text()).toContain("코드 스니펫 (Shiki)")

    editor.value?.chain().focus().updateAttributes("codeBlock", { language: "go" }).run()
    await nextTick()
    expect(editor.value?.getHTML()).toContain('class="language-go"')

    wrapper.unmount()
  })

  it("inserts a YouTube embed from the YouTube dialog button", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: { modelValue: "<p>Video</p>", config: BOARD_CONFIG, profile: "post" },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorImageDialog: true,
          NuboEditorLinkDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    expect(wrapper.find('[aria-label="YouTube 동영상 삽입"]').exists()).toBe(true)

    editor.value?.commands.setYoutubeVideo({
      src: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      width: 640,
      height: 360,
    })
    await nextTick()
    expect(editor.value?.getHTML()).toContain("data-youtube-video")

    wrapper.unmount()
  })

  it("keeps comment profile compact without sticky post toolbar or table bar", async () => {
    const editor = shallowRef<Editor | null>(null)
    const wrapper = await mountSuspended(NuboTiptapEditor, {
      props: { modelValue: "<p>Comment</p>", config: BOARD_CONFIG, profile: "comment" },
      global: {
        provide: { [nuboEditorKey as symbol]: createEditorContext(editor) },
        stubs: {
          NuboEditorLinkDialog: true,
        },
      },
      attachTo: document.body,
    })

    await nextTick()
    expect(wrapper.html()).not.toContain("sticky top-14")
    expect(wrapper.find('[aria-label="표 편집 도구"]').exists()).toBe(false)
    expect(wrapper.find('[aria-label="문단 스타일"]').exists()).toBe(false)

    wrapper.unmount()
  })
})
