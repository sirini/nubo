import withNuxt from "./.nuxt/eslint.config.mjs"

export default withNuxt({
  rules: {
    "vue/html-self-closing": [
      "error",
      {
        html: {
          void: "always",
          normal: "never",
          component: "always",
        },
        svg: "always",
        math: "always",
      },
    ],
  },
}, {
  // 주소가 되는 파일이라 index, [slug] 같은 이름을 쓴다.
  files: ["app/skins/*/pages/**/*.vue"],
  rules: { "vue/multi-word-component-names": "off" },
})
