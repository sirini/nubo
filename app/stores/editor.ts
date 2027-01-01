import type { Editor } from "@tiptap/vue-3"
import { defineStore, skipHydrate } from "pinia"
import type { AcceptableValue } from "reka-ui"
import { ref } from "vue"
import { toast } from "vue-sonner"
import { useEditor } from "~/composables/useEditor.client"
import {
  BOARD,
  BOARD_CONFIG,
  STATUS,
  type BoardAttachment,
  type BoardConfig,
  type WriteDraftParam,
} from "~/types/board"
import type { Pair } from "~/types/common"
import { editableDeal, emptyDeal, type DealForm } from "~/types/deal"
import { pollFormOf, pollParamOf, type BoardField, type PollForm } from "~/types/extra"
import type { ItemLink } from "~/types/item"
import type {
  EditorHeadings,
  EditorModifyParam,
  EditorPreviewAttachedImage,
  EditorRemoveAttached,
  EditorSelectedImage,
  EditorTagItem,
  EditorWriteParam,
} from "~/types/editor"
import { useLocalStorage, useDebounceFn } from "#imports"
import { photoPixels, rememberPixels, type BodyPhoto } from "~/utils/photoPixels"
import { dropKeptEdits, findKeptEdits, keptEditKey, sameDraft, storeKeptEdit, type KeptEdit } from "~/utils/keptEdit"
import { bodyPhotos, coverPhoto, coverToSave, isOwnCover } from "~/utils/postMeta"
import { isOnlyTemplate } from "~/utils/postTemplate"

export const useEditorStore = defineStore("editor", () => {
  const newsletterOffer = useNewsletterOffer()
  const { t } = useI18n()
  const trade = useTradeStore()
  const auth = useAuthStore()
  const { notifyAchievementCheck } = useAchievementInbox()
  const { editPhoto } = usePhotoEditor()
  const draftApi = usePostTools()
  const keys = useAnonymousKeyStore()
  const nuxtConfig = useRuntimeConfig()
  const {
    getBoardConfig,
    getSuggestionTags,
    getSuggestionTitles,
    getThumbnailImage,
    loadOriginalPost,
    modifyPrevPost,
    editorRemoveAttachedFile,
    uploadEditorImages,
    writeNewPost,
  } = useEditor()
  const attaches = ref<File[]>([])
  const deal = ref<DealForm>(emptyDeal())
  const linkedItems = ref<ItemLink[]>([])
  // AI가 찾은 제품 이름. 새 아이템을 등록할 때 미리 채운다.
  const itemHint = ref({ brand: "", name: "" })
  // 게시판이 정한 추가 입력 항목과 적은 값
  const fields = ref<BoardField[]>([])
  const fieldValues = ref<Record<string, string>>({})
  const poll = ref<PollForm | null>(null)
  const summary = ref("")
  // 표지로 고른 본문 사진. 비어 있으면 알아서 고른다.
  const cover = ref("")
  // 고치는 글에 이미 있던 투표. 표가 들어왔으면 질문과 보기를 바꿀 수 없다.
  const savedPoll = ref<"none" | "empty" | "voted">("none")
  const categories = ref<Pair[]>([])
  const categoryUid = ref<number>(0)
  const config = ref<BoardConfig>(BOARD_CONFIG)
  const content = ref<string>("")
  const editor = shallowRef<Editor | null>(null)
  const editorHeadings = ref<string>("")
  const editorRemoveAttachedInfo = ref<EditorRemoveAttached>({ fileUid: 0, index: 0 })
  const files = ref<BoardAttachment[]>([])
  const images = ref<File[]>([])
  const isAddLinkDialog = ref<boolean>(false)
  const isConfirmDialog = ref<boolean>(false)
  const isDragging = ref<boolean>(false)
  const isImageUploadDialog = ref<boolean>(false)
  const isAdmin = ref<boolean>(false)
  const affiliateMinLevel = ref(0)
  // 레벨이나 회원 그룹 때문에 새 글을 쓸 수 없는 까닭
  const writeDenied = ref("")
  // 고치는 글이 이미 제휴 링크로 올라가 있었는지. 레벨 기준이 올라가도 그대로 둘 수 있다.
  const savedAffiliate = ref(false)
  const isNotice = ref<boolean>(false)
  const isPopOver = ref<Record<string, boolean>>({})
  const isSearchingTags = ref<boolean>(false)
  const isSearchingTitles = ref<boolean>(false)
  const isSecret = ref<boolean>(false)
  const commentsClosed = ref<boolean>(false)
  const isUploading = ref<boolean>(false)
  const isWriting = ref<boolean>(false)
  const postUid = ref<number>(0)
  const previewEditorSelectedImages = ref<EditorSelectedImage[]>([])
  const previewInsertImages = ref<string[]>([])
  const runtimeConfig = useRuntimeConfig()
  const tag = ref<string>("")
  const tags = ref<string[]>([])
  const tagSuggestions = ref<EditorTagItem[]>([])
  const thumbnails = ref<EditorPreviewAttachedImage[]>([])
  const title = ref<string>("")
  const titleSuggestions = ref<string[]>([])
  // localStorage 값은 이전 버전 또는 수동 변경으로 타입이 깨질 수 있으므로 외부 입력으로 취급
  const draftPost = useLocalStorage<unknown>("nubo-draft-post", null)
  let draftSaveTimer: ReturnType<typeof setTimeout> | undefined
  const canRestoreDraft = ref(false)
  const isDraftSaveSuspended = ref(true)
  // 게시판이 새 글에 미리 채워 두는 내용
  const template = ref("")

  const normalizeDraft = (value: unknown): WriteDraftParam | null => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null

    const draft = value as Record<string, unknown>
    return {
      boardId: typeof draft.boardId === "string" ? draft.boardId : undefined,
      title: typeof draft.title === "string" ? draft.title : "",
      content: typeof draft.content === "string" ? draft.content : "",
      tags: Array.isArray(draft.tags)
        ? draft.tags.filter((tag): tag is string => typeof tag === "string")
        : [],
      isSecret: draft.isSecret === true,
      commentsClosed: draft.commentsClosed === true,
      isNotice: draft.isNotice === true,
      categoryUid:
        typeof draft.categoryUid === "number" && Number.isFinite(draft.categoryUid)
          ? draft.categoryUid
          : 0,
      trade:
        draft.trade && typeof draft.trade === "object"
          ? (draft.trade as WriteDraftParam["trade"])
          : undefined,
      deal:
        draft.deal && typeof draft.deal === "object"
          ? (draft.deal as WriteDraftParam["deal"])
          : undefined,
      fields: draft.fields && typeof draft.fields === "object" ? (draft.fields as Record<string, string>) : undefined,
      poll: draft.poll && typeof draft.poll === "object" ? (draft.poll as PollForm) : undefined,
      items: Array.isArray(draft.items) ? (draft.items as ItemLink[]) : undefined,
      summary: typeof draft.summary === "string" ? draft.summary : "",
      cover: typeof draft.cover === "string" ? draft.cover : "",
      updatedAt:
        typeof draft.updatedAt === "number" && Number.isFinite(draft.updatedAt)
          ? draft.updatedAt
          : undefined,
      savedUid: typeof draft.savedUid === "number" && draft.savedUid > 0 ? draft.savedUid : undefined,
    }
  }

  const normalizedDraft = computed(() => normalizeDraft(draftPost.value))

  const hasMeaningfulContent = (html: string) => {
    const hasContentNode = /<(img|table|pre|blockquote|ul|ol|iframe)\b/i.test(html)
    const textContent = html
      .replace(/<[^>]*>/g, "")
      .replaceAll("&nbsp;", " ")
      .trim()
    return hasContentNode || textContent.length > 0
  }

  const hasDraftContent = computed(() => {
    const draft = normalizedDraft.value
    if (!draft || (draft.boardId && draft.boardId !== config.value.id)) return false

    return (
      draft.title.trim().length > 0 || hasMeaningfulContent(draft.content) || draft.tags.length > 0
    )
  })
  const isLoadDraft = computed(() => canRestoreDraft.value && hasDraftContent.value)
  const lastDraftSavedAt = computed(() =>
    hasDraftContent.value ? normalizedDraft.value?.updatedAt || 0 : 0,
  )

  // 이 게시판에 있는 분류면 그대로 쓰고, 고르지 않았거나 지워진 분류면 첫 분류를 고른다.
  const pickCategory = (uid: number) => {
    const found = categories.value.some((category) => category.uid === uid)
    categoryUid.value = found ? uid : (categories.value[0]?.uid ?? 0)
  }

  // 게시판 설정값 가져오기
  const loadBoardConfig = async (id: string) => {
    isAdmin.value = false
    writeDenied.value = ""
    try {
      const response = await getBoardConfig(id)
      if (!response.success) {
        toast(`❌ 게시판 설정값들을 가져오지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      config.value = response.result.config
      isAdmin.value = response.result.isAdmin
      writeDenied.value = response.result.writeDenied ? apiErrorText(response.result.writeDenied, t) : ""
      affiliateMinLevel.value = response.result.affiliateMinLevel ?? 0
      categories.value = response.result.categories
      pickCategory(0)
      fields.value = response.result.fields ?? []
      template.value = response.result.template ?? ""
    } catch (e) {
      toast(`❌ 게시판 설정값들을 가져오지 못했습니다: ${e}`)
    }
  }

  // 글자 색상 변경하기
  const selectColor = (event: Event) => {
    const target = event.target as HTMLInputElement
    if (target && editor.value) {
      editor.value.chain().focus().setColor(target.value).run()
    }
  }

  // 링크 설정하기
  const setLink = (url: string) => {
    if (!editor.value) return
    if (url === "") {
      editor.value.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    editor.value.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }

  // 헤딩 선택하기
  const toggleHeading = (value: AcceptableValue) => {
    let level: EditorHeadings | undefined

    if (typeof value === "string") {
      const parsed = parseInt(value, 10)
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 4) {
        level = parsed as EditorHeadings
      }
    } else if (typeof value === "number") {
      if (value >= 1 && value <= 4) {
        level = value as EditorHeadings
      }
    }

    if (!editor.value) {
      return
    }

    if (String(value) === "0") {
      editor.value.chain().focus().setParagraph().run()
      return
    }

    if (level === undefined) return

    editor.value.chain().focus().toggleHeading({ level }).run()
  }

  // 헤딩이 선택되었는지 확인하기
  const isHeadingActive = () => {
    if (!editor.value) return false

    return (
      editor.value.isActive("heading", { level: 1 }) ||
      editor.value.isActive("heading", { level: 2 }) ||
      editor.value.isActive("heading", { level: 3 }) ||
      editor.value.isActive("heading", { level: 4 })
    )
  }

  // 선택한 이미지 파일들을 미리 보여주기
  const changeSelectedImages = (targets: FileList | null) => {
    previewInsertImages.value.forEach((url) => URL.revokeObjectURL(url))
    previewInsertImages.value = []
    images.value = []

    if (!targets) {
      return
    }

    let totalSize = 0
    const arr = Array.from(targets)
    for (const target of arr) {
      totalSize += target.size
      if (totalSize > parseInt(runtimeConfig.public.fileSizeLimit)) {
        toast(`⚠️ 파일 크기 제한을 초과하였습니다: ${totalSize} > ${runtimeConfig.public.fileSizeLimit}`)
        break
      }
      images.value.push(target)
      previewInsertImages.value.push(URL.createObjectURL(target))
    }
    toast(`⚠️ 업로드 버튼을 클릭하셔야 파일이 올라갑니다`)
  }

  // 본문 작성란에 사진들을 차례대로 넣고 그 아래에서 이어 쓰게 하기
  // 고른 자리의 뒤에 넣는다. 방금 넣은 사진이 골라진 채여도 새 사진으로 바뀌지 않는다.
  const insertPhotos = (photos: BodyPhoto[], row = false) => {
    if (!editor.value || photos.length < 1) return
    const images = photos.map(({ src, alt, pixels }) => ({ type: "image", attrs: { src, alt: alt || null, pixels: pixels ?? photoPixels(src) } }))
    const { $to } = editor.value.state.selection
    // 사진 줄이나 설명 안에서 부르면 그 블록 전체의 뒤에 넣는다.
    const inside = Array.from({ length: $to.depth }, (_, index) => index + 1).find((depth) => ["photoRow", "figure"].includes($to.node(depth).type.name))
    editor.value
      .chain()
      .focus()
      .insertContentAt(inside ? $to.after(inside) : $to.pos, [...(row && images.length > 1 ? [{ type: "photoRow", content: images }] : images), { type: "paragraph" }])
      .run()
  }
  const insertImageToEditor = (src: string) => insertPhotos([{ src }])

  // 선택된 이미지 파일들 업로드하고 작성란에 추가하기
  const uploadContentImages = async (files: File[]) => {
    if (isUploading.value) {
      toast(`⚠️ 다른 이미지를 업로드하고 있습니다`)
      return []
    }

    const targets = files.filter((file) => file.type.startsWith("image/"))
    if (targets.length < 1) {
      toast(`⚠️ 업로드할 이미지 파일이 없습니다`)
      return []
    }

    const totalSize = targets.reduce((sum, file) => sum + file.size, 0)
    const sizeLimit = parseInt(runtimeConfig.public.fileSizeLimit)
    if (totalSize > sizeLimit) {
      toast(`⚠️ 파일 크기 제한을 초과하였습니다: ${totalSize} > ${sizeLimit}`)
      return []
    }

    try {
      isUploading.value = true
      const response = await uploadEditorImages(config.value.uid, targets)
      if (!response.success) {
        toast(`❌ 이미지 파일 업로드에 실패하였습니다: ${apiErrorText(response.error, t)}`)
        return []
      }
      await Promise.all(response.result.map((src, index) => rememberPixels(src, targets[index])))
      return response.result
    } catch (e) {
      toast(`❌ 이미지 파일 업로드에 실패하였습니다: ${e}`)
      return []
    } finally {
      isUploading.value = false
    }
  }

  // 이미지 추가창에서 선택한 파일들을 업로드하고 작성란에 추가하기
  const uploadingImages = async (row = false) => {
    try {
      const sources = await uploadContentImages(images.value)
      insertPhotos(sources.map((src) => ({ src })), row)
      if (sources.length > 0) toast(`✅ 본문에 이미지를 삽입하였습니다`)
    } finally {
      images.value = []
      isImageUploadDialog.value = false
    }
  }

  // 유사한 글제목들 가져오기
  // 익명 게시판에서는 찾지 않는다. 쓰는 중인 제목이 주소에 실려 웹 서버의 기록에 IP와 함께 남기 때문이다.
  const searchTitles = useDebounceFn(async () => {
    if (title.value.length < 2 || config.value.anonymous) {
      titleSuggestions.value = []
      return
    }
    try {
      isSearchingTitles.value = true
      const response = await getSuggestionTitles(title.value, 5)
      if (!response.success) {
        toast(`❌ 유사한 글제목들을 조회하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      titleSuggestions.value = response.result.slice(0, 5)
    } catch (e) {
      toast(`❌ 유사한 글제목들을 조회하지 못했습니다: ${e}`)
    } finally {
      isSearchingTitles.value = false
    }
  })

  // 추천 태그 목록 가져오기
  const searchTags = useDebounceFn(async () => {
    if (tag.value.length < 2 || config.value.anonymous) return
    try {
      isSearchingTags.value = true
      const response = await getSuggestionTags(tag.value)
      if (!response.success) {
        toast(`❌ 유사한 태그들을 조회하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      tagSuggestions.value = response.result
    } catch (e) {
      toast(`❌ 유사한 태그들을 조회하지 못했습니다: ${e}`)
    } finally {
      isSearchingTags.value = false
    }
  }, 150)

  // 제안된 글제목 선택
  const selectSuggestedTitle = (suggestion: string) => {
    title.value = suggestion
    titleSuggestions.value = []
  }

  // 해시태그 추가하기
  const addTag = () => {
    for (const part of tag.value.split(/[,\s]+/)) {
      const value = part.replace(/[^a-zA-Z0-9_ㄱ-ㅎㅏ-ㅣ가-힣]/g, "")
      if (value && !tags.value.includes(value)) {
        tags.value.push(value)
      }
    }
    tag.value = ""
    tagSuggestions.value = []
  }

  // 해시태그 삭제하기
  const removeTag = (index: number) => {
    tags.value.splice(index, 1)
  }

  // 첨부파일들을 추가하고, 이미지는 따로 미리보기용 URL 만들어서 보관
  const manageAttachments = (fileList: FileList) => {
    let totalSize = 0
    const totalLimit = parseInt(nuxtConfig.public.fileSizeLimit)
    previewEditorSelectedImages.value.forEach((img) => URL.revokeObjectURL(img.url))
    previewEditorSelectedImages.value = []
    attaches.value = []
    const files = Array.from(fileList)

    files.forEach((file) => {
      if (config.value.anonymous && !file.type.startsWith("image/")) {
        toast(`⚠️ ${t("apiError.anonymousPhotos")}`)
        return
      }
      totalSize += file.size
      if (totalSize > totalLimit) {
        toast(`⚠️ 첨부 제한 크기를 초과하였습니다: 이후 파일들은 추가되지 않습니다`)
        return
      }
      attaches.value.push(file)
      if (file.type.startsWith("image/")) {
        previewEditorSelectedImages.value.push({
          file,
          url: URL.createObjectURL(file),
        })
      }
    })
  }

  // 첨부파일 추가하기
  const changeFileList = (e: Event) => {
    const target = e.target as HTMLInputElement
    if (target.files) {
      manageAttachments(target.files)
    }
    target.value = ""
  }

  // 바꿔 넣을 파일까지 더해 첨부 제한을 넘는지 확인하기
  const fitsSizeLimit = (list: File[], before: File, after: File) => {
    const total = list.reduce((sum, file) => sum + (file === before ? after.size : file.size), 0)
    if (total <= parseInt(nuxtConfig.public.fileSizeLimit)) return true
    toast(`⚠️ ${t("photo.tooLarge")}`)
    return false
  }

  // 아직 올리지 않은 첨부 사진을 편집하고 그 자리에 바꿔 넣기
  const editAttachment = async (index: number) => {
    const file = attaches.value[index]
    if (!file) return
    const edited = await editPhoto(file)
    const at = attaches.value.indexOf(file)
    if (!edited || edited === file || at < 0 || !fitsSizeLimit(attaches.value, file, edited)) return
    attaches.value[at] = edited
    const preview = previewEditorSelectedImages.value.find((item) => item.file === file)
    if (preview) {
      URL.revokeObjectURL(preview.url)
      preview.file = edited
      preview.url = URL.createObjectURL(edited)
    }
  }

  // 본문에 넣으려고 고른 사진을 올리기 전에 편집하기
  const editSelectedImage = async (index: number) => {
    const file = images.value[index]
    if (!file) return
    const edited = await editPhoto(file)
    const at = images.value.indexOf(file)
    if (!edited || edited === file || at < 0 || !fitsSizeLimit(images.value, file, edited)) return
    images.value[at] = edited
    URL.revokeObjectURL(previewInsertImages.value[at] ?? "")
    previewInsertImages.value[at] = URL.createObjectURL(edited)
  }

  // 아직 업로드 안된 첨부파일 제거하기
  const removeFromList = (index: number) => {
    const [file] = attaches.value.splice(index, 1)
    const previewIndex = previewEditorSelectedImages.value.findIndex((preview) => preview.file === file)
    if (previewIndex >= 0) {
      const [preview] = previewEditorSelectedImages.value.splice(previewIndex, 1)
      if (preview) URL.revokeObjectURL(preview.url)
    }
  }

  // 정말로 업로드된 첨부를 삭제할건지 물어보기
  const confirmRemoveFile = (fileUid: number, index: number) => {
    editorRemoveAttachedInfo.value = { fileUid, index }
    isConfirmDialog.value = true
  }

  // 글 수정시 이미 첨부되어 있던 파일을 제거하기
  const removeAttachedFile = async () => {
    const { fileUid, index } = editorRemoveAttachedInfo.value
    if (fileUid < 1 || index < 0) {
      toast(`⚠️ 삭제할 첨부 파일이 제대로 지정되지 않았습니다`)
      return
    }
    try {
      const response = await editorRemoveAttachedFile(config.value.uid, postUid.value, fileUid, keys.keyOf(postUid.value))
      if (!response.success) {
        toast(`❌ 첨부파일을 삭제하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      files.value.splice(index, 1)
      toast(`✅ 파일을 정상적으로 삭제하였습니다`)
    } catch (e) {
      toast(`❌ 첨부파일을 삭제하지 못했습니다: ${e}`)
    } finally {
      editorRemoveAttachedInfo.value = { fileUid: 0, index: 0 }
      isConfirmDialog.value = false
    }
  }

  // 첨부파일들 드롭 핸들러
  const dropAttaches = (e: DragEvent) => {
    isDragging.value = false
    const files = e.dataTransfer?.files
    if (files) {
      manageAttachments(files)
    }
  }

  // 현재 입력 폼만 초기화 (새 글 임시 보관본은 유지)
  const resetForm = () => {
    previewEditorSelectedImages.value.forEach((img) => URL.revokeObjectURL(img.url))
    previewEditorSelectedImages.value = []
    attaches.value = []
    content.value = ""
    deal.value = emptyDeal()
    savedAffiliate.value = false
    linkedItems.value = []
    fieldValues.value = {}
    poll.value = null
    savedPoll.value = "none"
    summary.value = ""
    cover.value = ""
    itemHint.value = { brand: "", name: "" }
    files.value = []
    isNotice.value = false
    isSecret.value = false
    commentsClosed.value = false
    isWriting.value = false
    tag.value = ""
    tags.value = []
    tagSuggestions.value = []
    title.value = ""
    thumbnails.value = []
  }

  // 작성 완료 후 입력 폼과 임시 보관본 초기화
  const clear = () => {
    cancelDraftSave()
    isDraftSaveSuspended.value = true
    dropSavedDraft()
    resetForm()
    draftPost.value = null
    canRestoreDraft.value = false
  }

  // 화면에 필요한 추가 항목과 거래·구매 정보가 빠졌는지 확인하고 이유를 돌려준다.
  const checkPurchaseInfo = () => {
    const empty = fields.value.find((field) => field.required && !fieldValues.value[field.uid]?.trim())
    if (empty) return t("extra.fieldNeeded", { name: recoverChars(empty.name) })
    if (poll.value && !pollParamOf(poll.value)) return t("extra.pollNeeded")
    if (config.value.type === BOARD.TRADE) return trade.validate()
    if (config.value.type !== BOARD.DEAL) return ""
    if (!/^https?:\/\/\S+\.\S+/i.test(deal.value.url.trim())) return t("deal.needUrl")
    if (!(deal.value.price > 0)) return t("deal.needPrice")
    if (deal.value.originalPrice > 0 && deal.value.originalPrice < deal.value.price) {
      return t("deal.originalTooLow")
    }
    return ""
  }

  const coverOfPost = () =>
    coverToSave(
      content.value,
      cover.value,
      attaches.value.some((file) => file.type.startsWith("image/")) || thumbnails.value.some(({ thumbnail }) => thumbnail),
    )

  // 블로그 글에만 요약과 표지를 둔다.
  const metaOfPost = () =>
    config.value.type === BOARD.BLOG && !config.value.anonymous ? { summary: summary.value.trim(), cover: coverOfPost() } : {}

  // 공통 파라미터들 반환
  const getParams = () => {
    return {
      boardUid: config.value.uid,
      categoryUid: categoryUid.value,
      deal: config.value.type === BOARD.DEAL ? { ...deal.value } : undefined,
      itemUids: linkedItems.value.map((item) => item.uid),
      content: content.value.trim().replaceAll("<p></p>", "<p>&nbsp;</p>"),
      files: attaches.value,
      isNotice: isNotice.value,
      isSecret: isSecret.value,
      commentsClosed: commentsClosed.value,
      tags: tags.value,
      title: title.value.trim(),
      fields: fields.value.length ? { ...fieldValues.value } : undefined,
      ...metaOfPost(),
      poll: poll.value
        ? (pollParamOf(poll.value) ?? undefined)
        : savedPoll.value !== "none"
          ? { question: "", choices: [], max: 1, ends: 0, remove: true }
          : undefined,
    }
  }

  // 올리기 전에 빠진 것을 찾는다. 없으면 빈 글이다.
  const formProblem = () => {
    if (title.value.trim().length < 2) return t("publish.needTitle")
    if (!hasMeaningfulContent(content.value)) return t("publish.needContent")
    return checkPurchaseInfo()
  }

  // 서버에 새로운 글쓰기 전송하기
  const submit = async () => {
    const missing = formProblem()
    if (missing) {
      toast(`⚠️ ${missing}`)
      return
    }
    const param: EditorWriteParam = getParams()
    try {
      isWriting.value = true
      // 예약을 먼저 푼다. 보관본을 지우지 못해도 정한 시각에 같은 글이 또 올라가지 않는다.
      if (draftPublishAt.value && !(await cancelSchedule(true))) return
      // 게시판 관리자의 공지는 익명이 아니라 자기 이름으로 올라간다.
      const key = config.value.anonymous && !(isAdmin.value && isNotice.value) ? newAnonymousKey() : undefined
      const response =
        config.value.type === BOARD.TRADE
          ? await trade.writePost({ ...param, ...trade.form })
          : await writeNewPost(param, key)
      if (!response.success) {
        toast(`❌ 게시글을 작성하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      const writtenPostUid =
        typeof response.result === "number" ? response.result : response.result?.postUid
      if (writtenPostUid > 0) {
        if (key) keys.remember(writtenPostUid, key)
        notifyAchievementCheck()
        clear()
        trade.resetForm()
        newsletterOffer.value = true
        navigateTo(`/board/${config.value.id}/${writtenPostUid}`)
      }
    } catch (e) {
      toast(`❌ 게시글을 작성하지 못했습니다: ${e}`)
    } finally {
      isWriting.value = false
    }
  }

  // 서버에 기존글 수정 내용 전송하기
  const modify = async () => {
    const missing = formProblem()
    if (missing) {
      toast(`⚠️ ${missing}`)
      return
    }
    const wp: EditorWriteParam = getParams()
    const param: EditorModifyParam = {
      ...wp,
      postUid: postUid.value,
    }

    try {
      isWriting.value = true
      const response =
        config.value.type === BOARD.TRADE
          ? await trade.modifyPost({ ...param, ...trade.form })
          : await modifyPrevPost(param, keys.keyOf(param.postUid))
      if (!response.success) {
        toast(`❌ 게시글을 수정하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      endEditSession(true)
      resetForm()
      navigateTo(`/board/${config.value.id}/${postUid.value}`)
    } catch (e) {
      toast(`❌ 게시글을 수정하지 못했습니다: ${e}`)
    } finally {
      isWriting.value = false
    }
  }

  // 기존에 작성해둔 글 내용 가져오기
  const loadPost = async () => {
    try {
      const response = await loadOriginalPost(config.value.uid, postUid.value, keys.keyOf(postUid.value))
      if (!response.success) {
        toast(`❌ 게시글 내용을 가져오지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }

      resetForm()
      const post = response.result.post
      editBase.value = post.modified

      if (post.status === STATUS.REMOVED) {
        toast(`❌ 게시글이 삭제되어 수정할 수 없습니다`)
        navigateTo(`/board/${config.value.id}/page/1`)
      }
      response.result.tags.forEach((tag) => tags.value.push(tag.name))
      isNotice.value = post.status === STATUS.NOTICE
      isSecret.value = post.status === STATUS.SECRET
      commentsClosed.value = post.commentsClosed === true
      pickCategory(post.category.uid)
      content.value = post.content
      title.value = recoverChars(post.title)
      summary.value = recoverChars(post.summary ?? "")
      cover.value = pickedCover(post.cover)
      linkedItems.value = response.result.items ?? []
      for (const field of response.result.fields ?? []) fieldValues.value[field.uid] = recoverChars(field.value)
      if (response.result.poll) {
        poll.value = pollFormOf(response.result.poll)
        savedPoll.value = response.result.poll.voters > 0 ? "voted" : "empty"
      }
      deal.value = editableDeal(post.deal)
      savedAffiliate.value = deal.value.affiliate
      files.value = response.result.files
      // 모두 받은 다음에 끝낸다. 나중에 표지가 바뀌면 고치지 않은 글을 고친 것으로 안다.
      const received = await Promise.all(files.value.map(async (file) => ({ file, thumbnail: await getThumb(file.uid) })))
      for (const { file, thumbnail } of received) {
        // 첨부 사진이라 저절로 표지가 된 것은 고른 표지가 아니다.
        if (thumbnail && getPreviewImage(thumbnail) === getPreviewImage(cover.value)) cover.value = ""
        thumbnails.value.push({
          fileUid: file.uid,
          isPopOver: false,
          thumbnail,
        })
      }
    } catch (e) {
      toast(`❌ 게시글 내용을 가져오지 못했습니다: ${e}`)
    }
  }

  // 기존에 첨부한 이미지 파일의 썸네일 경로 가져오기
  const getThumb = async (fileUid: number) => {
    try {
      const response = await getThumbnailImage(fileUid)
      if (!response.success) {
        return ""
      }
      return response.result
    } catch {
      console.error(`❌ 미리보기 이미지가 없습니다: ${fileUid}`)
    }
    return ""
  }

  // 저장한 표지가 저절로 고른 첫 사진이면 고르지 않은 것으로 본다. 나중에 첫 사진이 바뀌면 표지도 따라 바뀐다.
  const pickedCover = (saved: string) => {
    if (isOwnCover(saved)) return saved
    const photo = coverPhoto(content.value, saved)
    return photo === bodyPhotos(content.value)[0] ? "" : photo
  }

  // 지금 입력 칸에 있는 내용
  const formDraft = (): WriteDraftParam => ({
    boardId: config.value.id,
    title: title.value,
    content: content.value,
    tags: [...tags.value],
    isSecret: isSecret.value,
    commentsClosed: commentsClosed.value,
    isNotice: isNotice.value,
    categoryUid: categoryUid.value,
    trade: config.value.type === BOARD.TRADE ? { ...trade.form } : undefined,
    deal: config.value.type === BOARD.DEAL ? { ...deal.value } : undefined,
    items: [...linkedItems.value],
    fields: { ...fieldValues.value },
    ...metaOfPost(),
    poll: poll.value ? { ...poll.value, choices: [...poll.value.choices] } : undefined,
    updatedAt: Date.now(),
  })

  const persistDraft = () => {
    if (!hasCurrentContent()) {
      draftPost.value = null
      canRestoreDraft.value = false
      return
    }
    draftPost.value = { ...formDraft(), savedUid: draftUid.value || undefined }
    queueSavedDraft()
  }

  const hasCurrentContent = () => {
    return (
      title.value.trim().length > 0 ||
      (hasMeaningfulContent(content.value) && !isOnlyTemplate(content.value, template.value)) ||
      tags.value.length > 0
    )
  }

  // 이미 올린 글을 고치는 동안의 내용은 글마다 따로 이 브라우저에 둔다. 새 글의 임시 저장과 섞이지 않는다.
  const keptEdit = ref<KeptEdit | null>(null)
  const isPostChangedSince = computed(() => !!keptEdit.value && keptEdit.value.base !== editBase.value)
  const editBase = ref(0)
  let editTimer: ReturnType<typeof setTimeout> | undefined
  let editStart: WriteDraftParam | null = null
  // 로그인이 풀린 뒤에 저장해도 누구의 글인지 남도록 시작할 때 적어 둔다.
  let editUser = 0

  // 이번에 고치는 내용을 두는 자리와, 아직 고르지 않은 지난번 내용들
  let editKey = ""
  let keptEdits: ReturnType<typeof findKeptEdits> = []

  // 글을 불러온 다음에 부른다. 지난번에 고치던 내용이 있으면 keptEdit에 담아 화면이 물어보게 한다.
  const startEditSession = () => {
    editStart = formDraft()
    editUser = auth.user.uid
    editKey = keptEditKey(postUid.value)
    keptEdits = findKeptEdits(postUid.value).filter(({ edit }) => edit.userUid === editUser && !sameDraft(edit.draft, editStart!))
    keptEdit.value = keptEdits[0]?.edit ?? null
  }

  const flushEdit = () => {
    clearTimeout(editTimer)
    editTimer = undefined
    if (!editStart) return
    const draft = formDraft()
    if (sameDraft(draft, editStart)) return storeKeptEdit(editKey)
    storeKeptEdit(editKey, { userUid: editUser, base: editBase.value, updatedAt: Date.now(), draft })
  }

  const saveEdit = () => {
    if (!editStart) return
    clearTimeout(editTimer)
    editTimer = setTimeout(flushEdit, 1000)
  }

  const restoreEdit = () => {
    const kept = keptEdits.shift()
    if (!kept) return
    applyDraft(normalizeDraft(kept.edit.draft) ?? kept.edit.draft)
    // 이번 자리에 옮겨 적은 다음에 지운다. 더 오래된 것은 글을 올릴 때까지 남긴다.
    flushEdit()
    storeKeptEdit(kept.key)
    keptEdits = []
    keptEdit.value = null
  }

  const discardEdit = () => {
    const kept = keptEdits.shift()
    if (kept) storeKeptEdit(kept.key)
    keptEdit.value = keptEdits[0]?.edit ?? null
  }

  // 고친 글을 올렸으면 남긴 내용을 지우고, 그냥 떠나면 남긴다.
  const endEditSession = (submitted = false) => {
    if (submitted) dropKeptEdits(postUid.value)
    else flushEdit()
    clearTimeout(editTimer)
    editTimer = undefined
    editStart = null
    keptEdits = []
    keptEdit.value = null
  }

  // 쓰다 만 글을 서버에도 두어 다른 기기에서 이어 쓰게 한다. 이 브라우저의 보관본은 그대로 두므로 서버에 닿지 않아도 잃지 않는다.
  // 저장 하나하나는 시작한 때의 글(session)에만 적용된다. 그사이 다른 글을 열어도 섞이지 않는다.
  type DraftSession = { uid: number; paused: boolean }
  let session: DraftSession = { uid: 0, paused: false }
  let savedDraftTimer: ReturnType<typeof setTimeout> | undefined
  let savedDraftJob: Promise<unknown> = Promise.resolve()
  const draftUid = ref(0)
  const draftState = ref<"" | "saving" | "saved" | "failed">("")
  const draftSavedAt = ref(0)
  // 지금 쓰는 글을 올리기로 예약한 시각
  const draftPublishAt = ref(0)

  const startSavedDraft = (uid = 0, savedAt = 0) => {
    clearTimeout(savedDraftTimer)
    savedDraftTimer = undefined
    session = { uid, paused: false }
    draftUid.value = uid
    draftSavedAt.value = savedAt
    draftPublishAt.value = 0
    draftState.value = savedAt ? "saved" : ""
  }

  const saveToServer = (): Promise<boolean> => {
    clearTimeout(savedDraftTimer)
    savedDraftTimer = undefined
    const target = session
    const boardUid = config.value.uid
    const draft = normalizedDraft.value
    // 서버의 임시 저장함에는 누구의 글인지 남으므로 익명 게시판의 글은 이 브라우저에만 보관한다.
    if (!draft || !boardUid || config.value.anonymous) return Promise.resolve(false)
    const { savedUid: _, ...data } = draft
    const job = savedDraftJob.then(async () => {
      if (target.paused) return false
      if (target === session) draftState.value = "saving"
      let failure: string
      try {
        const response = await draftApi.saveDraft(target.uid, boardUid, draft.title, JSON.stringify(data))
        if (response.success) {
          target.uid = response.result.uid
          if (target === session) {
            draftUid.value = target.uid
            draftSavedAt.value = response.result.modified
            draftPublishAt.value = response.result.publishAt ?? 0
            draftState.value = "saved"
            if (normalizedDraft.value) draftPost.value = { ...normalizedDraft.value, savedUid: target.uid }
          }
          return true
        }
        failure = response.error
      } catch (e) {
        failure = e instanceof Error ? e.message : String(e)
      }
      // 다른 기기에서 지웠거나 올린 글, 꽉 찬 보관함은 되풀이해도 저장되지 않는다. 직접 저장을 누를 때까지 멈춘다.
      if (/draft not found|too many drafts|invalid draft/.test(failure)) {
        target.paused = true
        if (failure.includes("draft not found")) target.uid = 0
        if (target === session) {
          draftUid.value = target.uid
          toast(apiErrorText(failure, t))
        }
      }
      if (target === session) draftState.value = "failed"
      return false
    })
    savedDraftJob = job
    return job
  }

  // 쓰는 동안에는 몇 초에 한 번만 보낸다.
  const queueSavedDraft = () => {
    if (savedDraftTimer || session.paused || config.value.anonymous) return
    savedDraftTimer = setTimeout(() => void saveToServer(), 5000)
  }

  // 글을 올렸으므로 서버의 보관본도 지운다. 보내던 저장이 끝난 다음에 지워야 다시 생기지 않는다.
  const dropSavedDraft = () => {
    const target = session
    startSavedDraft()
    savedDraftJob = savedDraftJob.then(async () => {
      target.paused = true
      if (target.uid) await draftApi.removeDraft(target.uid).catch(() => {})
    })
  }

  // 지금 바로 저장한다.
  const keepDraft = async () => {
    if (!hasCurrentContent()) return void toast(t("draft.nothing"))
    session.paused = false
    cancelDraftSave()
    persistDraft()
    if (await saveToServer()) toast.success(t("draft.saved"))
    else if (!session.paused) toast(t("draft.onlyHere"))
  }

  // 정한 시각에 올리게 한다. 임시 저장한 글이 그대로 올라가므로 먼저 저장한다.
  const schedulePost = async (publishAt: number) => {
    const missing = formProblem()
    if (missing) return void toast(`⚠️ ${missing}`)
    if (attaches.value.length) return void toast(`⚠️ ${t("publish.noFiles")}`)
    isWriting.value = true
    try {
      session.paused = false
      cancelDraftSave()
      persistDraft()
      if (!(await saveToServer())) return void (session.paused || toast.error(t("publish.saveFirst")))
      const response = await draftApi.publishDraft(session.uid, publishAt)
      if (!response.success) return void toast.error(apiErrorText(response.error, t))
      toast.success(t("publish.scheduled", { time: dateMinute(publishAt) }))
      const list = `/board/${config.value.id}`
      // 서버의 저장본은 올릴 때까지 남긴다.
      isDraftSaveSuspended.value = true
      startSavedDraft()
      resetForm()
      draftPost.value = null
      canRestoreDraft.value = false
      await navigateTo(list)
    } catch (e) {
      toast.error(apiErrorText(e, t))
    } finally {
      isWriting.value = false
    }
  }

  const cancelSchedule = async (quiet = false) => {
    try {
      const response = await draftApi.publishDraft(draftUid.value, 0)
      if (response.success) {
        draftPublishAt.value = 0
        if (!quiet) toast.success(t("publish.cancelled"))
        return true
      }
      toast.error(apiErrorText(response.error, t))
    } catch (e) {
      toast.error(apiErrorText(e, t))
    }
    return false
  }

  // 다른 글을 열기 전에 지금 글을 저장하고 비운다. 저장하지 못하면 그대로 둔다.
  const leaveDraft = async () => {
    if (hasCurrentContent()) {
      session.paused = false
      cancelDraftSave()
      persistDraft()
      if (!(await saveToServer())) return false
    }
    cancelDraftSave()
    resetForm()
    startSavedDraft()
    return true
  }

  const forgetDraft = () => {
    session.paused = true
    session.uid = 0
    clearTimeout(savedDraftTimer)
    savedDraftTimer = undefined
    draftUid.value = 0
    draftState.value = ""
  }

  const openDraft = async (uid: number) => {
    try {
      const response = await draftApi.loadDraft(uid)
      if (!response.success) return void toast(apiErrorText(response.error, t))
      const draft = normalizeDraft(JSON.parse(response.result.data ?? "null"))
      if (!draft) return void toast(t("apiError.draftInvalid"))
      startSavedDraft(uid, response.result.modified)
      draftPublishAt.value = response.result.publishAt ?? 0
      applyDraft(draft)
    } catch (e) {
      toast(apiErrorText(e, t))
    }
  }

  const cancelDraftSave = () => {
    if (draftSaveTimer) clearTimeout(draftSaveTimer)
    draftSaveTimer = undefined
  }

  // 입력 발생 시 호출할 디바운스 함수
  const saveDraft = () => {
    if (isDraftSaveSuspended.value) return
    cancelDraftSave()
    draftSaveTimer = setTimeout(persistDraft, 1000)
  }

  const flushDraft = () => {
    if (editStart) return flushEdit()
    cancelDraftSave()
    if (hasCurrentContent()) persistDraft()
  }

  // 화면을 떠날 때 최신 내용을 보관하고 공유 중인 입력 상태는 비우기
  const preserveDraftAndReset = () => {
    cancelDraftSave()
    if (hasCurrentContent()) {
      persistDraft()
      if (savedDraftTimer) void saveToServer()
    }
    isDraftSaveSuspended.value = true
    resetForm()
    startSavedDraft()
  }

  const startDraftSession = () => {
    cancelDraftSave()
    canRestoreDraft.value = hasDraftContent.value
    startSavedDraft()
    if (template.value && !content.value) content.value = template.value
    isDraftSaveSuspended.value = false
  }

  // 임시 보관중이던 글 불러오기
  const loadDraft = () => {
    const draft = normalizedDraft.value
    if (!draft || !hasDraftContent.value) return
    startSavedDraft(draft.savedUid ?? 0)
    applyDraft(draft)
  }

  const applyDraft = (draft: WriteDraftParam) => {
    title.value = draft.title
    content.value = draft.content
    tags.value = [...draft.tags]
    isSecret.value = draft.isSecret
    commentsClosed.value = draft.commentsClosed === true
    isNotice.value = draft.isNotice
    pickCategory(draft.categoryUid)
    if (draft.trade) Object.assign(trade.form, draft.trade)
    if (draft.deal) deal.value = { ...emptyDeal(), ...draft.deal }
    linkedItems.value = [...(draft.items ?? [])]
    fieldValues.value = { ...draft.fields }
    poll.value = draft.poll ?? null
    summary.value = draft.summary ?? ""
    cover.value = pickedCover(draft.cover ?? "")
    canRestoreDraft.value = false
  }

  return {
    affiliateMinLevel,
    writeDenied,
    savedAffiliate,
    attaches,
    categories,
    categoryUid,
    config,
    content,
    deal,
    // 브라우저에 저장한 임시 글이다. 서버가 보낸 빈 값으로 덮어쓰지 않는다.
    draftPost: skipHydrate(draftPost),
    editor,
    editorHeadings,
    editorRemoveAttachedInfo,
    files,
    images,
    isAddLinkDialog,
    isConfirmDialog,
    isDragging,
    isLoadDraft,
    isImageUploadDialog,
    isAdmin,
    isNotice,
    isPopOver,
    isSearchingTags,
    isSearchingTitles,
    isSecret,
    commentsClosed,
    isUploading,
    isWriting,
    lastDraftSavedAt,
    linkedItems,
    fields,
    fieldValues,
    poll,
    summary,
    cover,
    savedPoll,
    itemHint,
    hasMeaningfulContent,
    postUid,
    previewEditorSelectedImages,
    previewInsertImages,
    tag,
    tags,
    tagSuggestions,
    thumbnails,
    title,
    titleSuggestions,

    addTag,
    changeFileList,
    changeSelectedImages,
    confirmRemoveFile,
    clear,
    cancelDraftSave,
    dropAttaches,
    editAttachment,
    editSelectedImage,
    flushDraft,
    getThumb,
    insertImageToEditor,
    insertPhotos,
    keptEdit,
    isPostChangedSince,
    formProblem,
    schedulePost,
    cancelSchedule,
    draftPublishAt,
    startEditSession,
    saveEdit,
    restoreEdit,
    discardEdit,
    endEditSession,
    isHeadingActive,
    loadBoardConfig,
    loadDraft,
    loadPost,
    modify,
    removeAttachedFile,
    removeFromList,
    removeTag,
    resetForm,
    preserveDraftAndReset,
    startDraftSession,
    draftUid,
    draftState,
    draftSavedAt,
    template,
    forgetDraft,
    keepDraft,
    leaveDraft,
    openDraft,
    saveDraft,
    searchTags,
    searchTitles,
    selectColor,
    selectSuggestedTitle,
    setLink,
    submit,
    toggleHeading,
    uploadContentImages,
    uploadingImages,
  }
})
