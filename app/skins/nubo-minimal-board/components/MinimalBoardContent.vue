<template>
  <!-- eslint-disable vue/no-v-html -- 게시글 HTML은 useSanitize()로 정제합니다. -->
  <div
    ref="contentElement"
    class="nubo minimal-board-prose text-[0.98rem] leading-7 text-foreground/95"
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
