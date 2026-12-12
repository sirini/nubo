import type { HighlighterCore } from "shiki/core"

export type SupportedLanguage =
  | "cpp"
  | "css"
  | "go"
  | "html"
  | "java"
  | "javascript"
  | "json"
  | "kotlin"
  | "markdown"
  | "php"
  | "python"
  | "rust"
  | "shellscript"
  | "sql"
  | "swift"
  | "text"
  | "typescript"
  | "vue"
  | "yaml"

const LANGUAGE_ALIASES: Record<string, SupportedLanguage> = {
  bash: "shellscript",
  c: "cpp",
  cpp: "cpp",
  css: "css",
  go: "go",
  golang: "go",
  html: "html",
  java: "java",
  javascript: "javascript",
  js: "javascript",
  json: "json",
  kotlin: "kotlin",
  kt: "kotlin",
  markdown: "markdown",
  md: "markdown",
  php: "php",
  plaintext: "text",
  py: "python",
  python: "python",
  rs: "rust",
  rust: "rust",
  sh: "shellscript",
  shell: "shellscript",
  shellscript: "shellscript",
  sql: "sql",
  swift: "swift",
  text: "text",
  ts: "typescript",
  typescript: "typescript",
  vue: "vue",
  yaml: "yaml",
  yml: "yaml",
  zsh: "shellscript",
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  vue: "Vue",
  html: "HTML",
  css: "CSS",
  go: "Go",
  python: "Python",
  swift: "Swift",
  kotlin: "Kotlin",
  java: "Java",
  rust: "Rust",
  cpp: "C++",
  php: "PHP",
  sql: "SQL",
  shellscript: "Shell / Bash",
  json: "JSON",
  yaml: "YAML",
  markdown: "Markdown",
  text: "Plain Text",
}

export const CODE_LANGUAGE_OPTIONS: Array<{ value: SupportedLanguage; label: string }> = (
  Object.entries(LANGUAGE_LABELS) as Array<[SupportedLanguage, string]>
).map(([value, label]) => ({ value, label }))

let highlighterPromise: Promise<HighlighterCore> | undefined

const getHighlighter = () => {
  if (!highlighterPromise) {
    highlighterPromise = Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [import("@shikijs/themes/github-light"), import("@shikijs/themes/github-dark")],
        langs: [
          import("@shikijs/langs/cpp"),
          import("@shikijs/langs/css"),
          import("@shikijs/langs/go"),
          import("@shikijs/langs/html"),
          import("@shikijs/langs/java"),
          import("@shikijs/langs/javascript"),
          import("@shikijs/langs/json"),
          import("@shikijs/langs/kotlin"),
          import("@shikijs/langs/markdown"),
          import("@shikijs/langs/php"),
          import("@shikijs/langs/python"),
          import("@shikijs/langs/rust"),
          import("@shikijs/langs/shellscript"),
          import("@shikijs/langs/sql"),
          import("@shikijs/langs/swift"),
          import("@shikijs/langs/typescript"),
          import("@shikijs/langs/vue"),
          import("@shikijs/langs/yaml"),
        ],
        engine: createJavaScriptRegexEngine(),
      }),
    )
  }

  return highlighterPromise
}

export const normalizeCodeLanguage = (language: string): SupportedLanguage => {
  const normalized = language.toLowerCase().replace(/^language-/, "")
  return LANGUAGE_ALIASES[normalized] || "text"
}

export const getCodeLanguageLabel = (language: string) =>
  LANGUAGE_LABELS[normalizeCodeLanguage(language)]

export const highlightCode = async (code: string, language: string): Promise<string> => {
  const highlighter = await getHighlighter()

  return highlighter.codeToHtml(code, {
    lang: normalizeCodeLanguage(language),
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
    defaultColor: false,
  })
}
