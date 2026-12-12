<template>
  <DropdownMenu v-if="isLoggedIn">
    <DropdownMenuTrigger as-child>
      <button
        type="button"
        class="inline-flex size-8 items-center justify-center rounded-full border border-border/80 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="내 계정 메뉴 열기"
      >
        <Avatar class="size-7">
          <AvatarImage :src="user.profile" :alt="user.name" />
          <AvatarFallback class="text-xs font-medium">{{ user.name.charAt(0) }}</AvatarFallback>
        </Avatar>
      </button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="w-48">
      <DropdownMenuLabel class="truncate text-xs font-medium text-foreground">
        {{ recoverChars(user.name) }}
      </DropdownMenuLabel>
      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem as-child class="cursor-pointer">
          <NuxtLink :to="`/user/${user.uid}`" class="flex items-center gap-2.5">
            <UserIcon class="size-4 text-muted-foreground" />
            <span>내 프로필</span>
          </NuxtLink>
        </DropdownMenuItem>
        <DropdownMenuItem v-if="isAdmin" as-child class="cursor-pointer">
          <NuxtLink to="/admin" class="flex items-center gap-2.5">
            <SettingsIcon class="size-4 text-muted-foreground" />
            <span>관리화면</span>
          </NuxtLink>
        </DropdownMenuItem>
        <DropdownMenuItem as-child class="cursor-pointer">
          <NuxtLink to="/support" class="flex items-center gap-2.5">
            <LifeBuoyIcon class="size-4 text-muted-foreground" />
            <span>고객 지원</span>
          </NuxtLink>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem as-child class="cursor-pointer text-destructive focus:text-destructive">
          <NuxtLink to="/delete-account" class="flex items-center gap-2.5">
            <Trash2Icon class="size-4" />
            <span>계정 삭제</span>
          </NuxtLink>
        </DropdownMenuItem>
        <DropdownMenuItem as-child class="cursor-pointer">
          <NuxtLink to="/auth/logout" class="flex items-center gap-2.5">
            <LogOutIcon class="size-4 text-muted-foreground" />
            <span>로그아웃</span>
          </NuxtLink>
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>

  <Button v-else size="sm" class="h-8 rounded-md px-3 text-xs font-medium" as-child>
    <NuxtLink to="/auth/login">로그인</NuxtLink>
  </Button>
</template>

<script setup lang="ts">
import {
  LifeBuoyIcon,
  LogOutIcon,
  SettingsIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-vue-next"
import { useNuboLayoutContext } from "~/providers/contexts/layout"

const { isLoggedIn, isAdmin, user } = useNuboLayoutContext()
</script>
