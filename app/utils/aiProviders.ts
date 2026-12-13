import type { AiProviderKey } from "~/types/ai"

export type AiModelPreset = {
  id: string
  label: string
  inputCostPer1mUsd: number
  outputCostPer1mUsd: number
}

export type AiProviderPreset = {
  key: AiProviderKey
  label: string
  baseUrl: string
  defaultModel: string
  defaultEffort: string
  models: AiModelPreset[]
}

export const AI_PROVIDER_PRESETS: AiProviderPreset[] = [
  {
    key: "openai",
    label: "OpenAI (Official)",
    baseUrl: "",
    defaultModel: "gpt-6-luna",
    defaultEffort: "none",
    models: [
      { id: "gpt-6-luna", label: "gpt-6-luna ($0.10 / $0.50)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
      { id: "gpt-6-luna-pro", label: "gpt-6-luna-pro ($0.10 / $0.50)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
      { id: "gpt-6.2-sol", label: "gpt-6.2-sol ($2.00 / $10.00)", inputCostPer1mUsd: 2.0, outputCostPer1mUsd: 10.0 },
      { id: "gpt-6.3-astra", label: "gpt-6.3-astra ($8.00 / $40.00)", inputCostPer1mUsd: 8.0, outputCostPer1mUsd: 40.0 },
    ],
  },
  {
    key: "openrouter",
    label: "OpenRouter (Multi-Model)",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openai/gpt-6-luna",
    defaultEffort: "auto",
    models: [
      { id: "openai/gpt-6-luna", label: "openai/gpt-6-luna ($0.10 / $0.50)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
      { id: "openai/gpt-6-luna-pro", label: "openai/gpt-6-luna-pro ($0.10 / $0.50)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
      { id: "anthropic/claude-haiku-5.5", label: "claude-haiku-5.5 ($0.10 / $0.50)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
      { id: "google/gemini-3.8-flash", label: "gemini-3.8-flash ($0.83 / $4.13)", inputCostPer1mUsd: 0.825, outputCostPer1mUsd: 4.125 },
      { id: "openai/gpt-6.2-sol", label: "openai/gpt-6.2-sol ($2.00 / $10.00)", inputCostPer1mUsd: 2.0, outputCostPer1mUsd: 10.0 },
      { id: "~openai/gpt-luna-latest", label: "gpt-luna-latest (OpenRouter alias)", inputCostPer1mUsd: 0.1, outputCostPer1mUsd: 0.5 },
    ],
  },
  {
    key: "gemini",
    label: "Google Gemini (OpenAI Compatible)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-2.5-flash",
    defaultEffort: "auto",
    models: [
      { id: "gemini-2.5-flash", label: "gemini-2.5-flash", inputCostPer1mUsd: 0.3, outputCostPer1mUsd: 2.5 },
      { id: "gemini-2.5-pro", label: "gemini-2.5-pro", inputCostPer1mUsd: 1.25, outputCostPer1mUsd: 10.0 },
    ],
  },
  {
    key: "ollama",
    label: "Ollama (Local Self-Hosted)",
    baseUrl: "http://127.0.0.1:11434/v1",
    defaultModel: "qwen3:8b",
    defaultEffort: "auto",
    models: [
      { id: "qwen3:8b", label: "qwen3:8b (Local Free)", inputCostPer1mUsd: 0, outputCostPer1mUsd: 0 },
      { id: "llama3.2", label: "llama3.2 (Local Free)", inputCostPer1mUsd: 0, outputCostPer1mUsd: 0 },
      { id: "gemma3", label: "gemma3 (Local Free)", inputCostPer1mUsd: 0, outputCostPer1mUsd: 0 },
    ],
  },
  {
    key: "custom",
    label: "Custom / Corporate Intranet API",
    baseUrl: "",
    defaultModel: "",
    defaultEffort: "auto",
    models: [],
  },
]

export const findAiProviderPreset = (key: string): AiProviderPreset => {
  return AI_PROVIDER_PRESETS.find((item) => item.key === key) ?? AI_PROVIDER_PRESETS[AI_PROVIDER_PRESETS.length - 1]!
}
