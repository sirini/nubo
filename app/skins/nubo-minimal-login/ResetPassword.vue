<template>
  <section class="flex min-h-[calc(100dvh-57px)] items-center justify-center px-4 py-12">
    <div class="w-full max-w-sm rounded-xl border border-border/80 bg-card p-7 sm:p-8">
      <header class="mb-6">
        <p class="nubo-kicker">Password</p>
        <h1 class="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
          비밀번호 초기화
        </h1>
        <p class="mt-1.5 text-xs text-muted-foreground">
          가입한 이메일 주소로 재설정 안내를 보내드립니다.
        </p>
      </header>

      <div class="space-y-4">
        <FormField v-if="isRequestedReset" name="requestedReset">
          <FormItem class="space-y-1.5 py-3 text-sm">
            <p class="font-medium text-foreground">안내 메일을 발송했습니다.</p>
            <p class="text-xs text-muted-foreground">메일함에서 재설정 링크를 확인해 주세요.</p>
          </FormItem>
          <Button variant="outline" class="w-full" as-child>
            <NuxtLink to="/auth/login">로그인으로 돌아가기</NuxtLink>
          </Button>
        </FormField>

        <FormField v-else name="resetPassword">
          <FormItem>
            <FormLabel class="text-xs font-medium text-muted-foreground">이메일</FormLabel>
            <FormControl>
              <Input
                v-model="joinEmail"
                type="email"
                placeholder="name@example.com"
                @keyup.enter="requestResetPassword"
              />
            </FormControl>
          </FormItem>

          <Button class="mt-4 w-full gap-2" @click="requestResetPassword">
            <MailIcon class="size-4" /> 초기화 메일 보내기
          </Button>
        </FormField>
      </div>
    </div>

    <CommonVLoadingDialog v-model="isLoading" />
  </section>
</template>

<script setup lang="ts">
import { MailIcon } from "lucide-vue-next"
import { useNuboLoginContext } from "~/providers/contexts/login"

const { isLoading, joinEmail, isRequestedReset, requestResetPassword } = useNuboLoginContext()
</script>
