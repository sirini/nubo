export type DeepStringRecord<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>
}

export type DotPath<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : DotPath<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export interface LocaleDefinition {
  readonly code: string
  readonly label: string
  readonly nativeLabel: string
  readonly htmlLang: string
  readonly dir?: "ltr" | "rtl"
}
