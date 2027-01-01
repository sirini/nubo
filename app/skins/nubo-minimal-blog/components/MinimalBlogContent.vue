<template>
  <!-- eslint-disable vue/no-v-html -- 게시글 HTML은 useSanitize()로 정제합니다. -->
  <div
    ref="contentElement"
    class="nubo minimal-blog-prose text-[1.04rem] leading-8 sm:text-[1.1rem]"
    @click="handleContentClick"
    v-html="sanitizedContent"
  ></div>
  <!-- eslint-enable vue/no-v-html -->
</template>

<script setup lang="ts">
import { toast } from "vue-sonner"

const props = defineProps<{ content: string }>()
const { t, locale } = useI18n()
const { sanitize } = useSanitize()
const contentElement = ref<HTMLElement>()
const sanitizedContent = computed(() => sanitize(props.content))

const renderCodeBlocks = async () => {
  await nextTick()
  const root = contentElement.value
  if (!root) return
  await Promise.all(
    [...root.querySelectorAll("pre > code")].map(async (codeBlock) => {
      const pre = codeBlock.parentElement
      if (!pre || pre.dataset.shiki === "true") return
      const language =
        [...codeBlock.classList].find((name) => name.startsWith("language-")) || "text"
      const highlighted = await highlightCode(codeBlock.textContent || "", language)
      const template = document.createElement("template")
      template.innerHTML = highlighted.trim()
      const rendered = template.content.firstElementChild
      if (!(rendered instanceof HTMLElement)) return
      rendered.dataset.shiki = "true"
      rendered.classList.add("nubo-code-pre")
      const wrapper = document.createElement("div")
      wrapper.className = "nubo-code-block"
      wrapper.dataset.language = normalizeCodeLanguage(language)
      const toolbar = document.createElement("div")
      toolbar.className = "nubo-code-toolbar"
      const label = document.createElement("span")
      label.className = "nubo-code-language"
      label.textContent = getCodeLanguageLabel(language)
      const copy = document.createElement("button")
      copy.type = "button"
      copy.className = "nubo-code-copy"
      copy.dataset.codeCopy = "true"
      copy.setAttribute("aria-label", t("board.copyCodeAria", { lang: label.textContent || "" }))
      copy.textContent = t("common.copy")
      toolbar.append(label, copy)
      wrapper.append(toolbar, rendered)
      pre.replaceWith(wrapper)
    }),
  )
}

const syncCopyLabels = () => {
  const root = contentElement.value
  if (!root) return
  root.querySelectorAll<HTMLButtonElement>("[data-code-copy]").forEach((btn) => {
    btn.textContent = t("common.copy")
  })
}

const handleContentClick = async (event: MouseEvent) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest<HTMLButtonElement>("[data-code-copy]")
  if (!button) return
  const code = button.closest(".nubo-code-block")?.querySelector("pre code")?.textContent || ""
  if (!code) return
  try {
    await navigator.clipboard.writeText(code)
    button.textContent = t("common.copied")
    window.setTimeout(() => {
      button.textContent = t("common.copy")
    }, 1600)
  } catch {
    toast(t("board.copyCodeFailed"))
  }
}

onMounted(renderCodeBlocks)
watch(() => props.content, renderCodeBlocks, { flush: "post" })
watch(locale, syncCopyLabels)
</script>

<style scoped>
.minimal-blog-prose :deep(h1),
.minimal-blog-prose :deep(h2),
.minimal-blog-prose :deep(h3) {
  scroll-margin-top: 6rem;
  letter-spacing: -0.03em;
  line-height: 1.3;
  word-break: keep-all;
}
.minimal-blog-prose :deep(h1) {
  margin-top: 2.5em;
  font-size: 1.85rem;
}
.minimal-blog-prose :deep(h2) {
  margin-top: 2.2em;
  font-size: 1.5rem;
}
.minimal-blog-prose :deep(h3) {
  margin-top: 1.9em;
  font-size: 1.25rem;
}
.minimal-blog-prose :deep(blockquote) {
  border-left: 2px solid var(--foreground);
  padding-left: 1.25rem;
  color: var(--muted-foreground);
  font-size: 1.05em;
}
.minimal-blog-prose :deep(img) {
  margin: 2rem auto;
  max-height: 78dvh;
  border-radius: 0.625rem;
  object-fit: contain;
}
.minimal-blog-prose :deep(img[data-align="left"]) {
  margin-left: 0;
}
.minimal-blog-prose :deep(img[data-align="right"]) {
  margin-right: 0;
}
</style>
