<template>
  <div>
    <div class="grid auto-cols-fr grid-flow-col gap-2">
      <Button v-if="shows('google')" as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
        <NuxtLink :href="urls.google" external>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" class="size-3.5 shrink-0">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          {{ t("auth.google") }}
        </NuxtLink>
      </Button>

      <Button v-if="shows('naver')" as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
        <NuxtLink :href="urls.naver" external>
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" class="size-3 shrink-0">
            <path
              d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z"
              fill="#03C75A"
            />
          </svg>
          {{ t("auth.naver") }}
        </NuxtLink>
      </Button>

      <Button v-if="shows('kakao')" as-child variant="outline" size="sm" class="h-9 w-full gap-1.5 text-xs">
        <NuxtLink :href="urls.kakao" external>
          <svg
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            fill="#FEE500"
            class="size-3.5 shrink-0"
          >
            <path
              d="M12 3c-5.523 0-10 3.53-10 7.885 0 2.815 1.872 5.285 4.687 6.68-.153.528-.984 3.4-1.017 3.624 0 0-.02.169.09.234a.3.3 0 0 0 .24.04c.315-.043 3.649-2.385 4.226-2.792A12.608 12.608 0 0 0 12 18.885c5.523 0 10-3.53 10-7.885S17.523 3 12 3z"
            />
          </svg>
          {{ t("auth.kakao") }}
        </NuxtLink>
      </Button>
    </div>
    <p v-if="inApp && enabled('google')" class="mt-2 text-xs leading-5 text-muted-foreground">{{ t("auth.googleInApp") }}</p>
  </div>
</template>

<script setup lang="ts">
// 구글, 네이버, 카카오로 로그인하거나 가입하는 단추. 마치면 redirect로 돌아온다.
const props = defineProps<{ redirect?: unknown }>()
const { t } = useI18n()
const { status, load } = useSignupStatus()
const socialUrls = useSocialLoginUrls()
const urls = computed(() => socialUrls(props.redirect))
// 카카오톡 같은 앱 안의 브라우저에서는 구글이 로그인을 막는다.
const inApp = ref(false)

// 이전 GOAPI는 켜 둔 목록을 주지 않으므로 모두 보여 준다.
const enabled = (provider: string) => status.value?.oauthProviders?.includes(provider) ?? true
const shows = (provider: string) => enabled(provider) && !(provider === "google" && inApp.value)

onMounted(() => {
  inApp.value = isInAppBrowser(navigator.userAgent)
  void load()
})
</script>
