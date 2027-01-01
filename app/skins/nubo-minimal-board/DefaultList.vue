<template>
  <section class="mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <div class="mx-auto" :style="`max-width: ${Math.max(config.width, 960)}px`">
      <header
        class="mb-6 flex flex-col gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between"
      >
        <div class="min-w-0 max-w-2xl">
          <h1 class="nubo-page-title">
            {{ recoverChars(config.name) }}
          </h1>
          <p v-if="config.info" class="mt-2 text-sm leading-6 text-muted-foreground">
            {{ recoverChars(config.info) }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Button v-if="isAdmin" variant="outline" size="icon" class="size-8" as-child>
            <NuxtLink :to="`/admin/board/${config.id}`" :aria-label="t('board.manage')">
              <SettingsIcon class="size-4" />
            </NuxtLink>
          </Button>
          <Button v-if="isLoggedIn && canWrite" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/board/${config.id}/write`">
              <PenLineIcon class="size-3.5" /> {{ t("board.writePost") }}
            </NuxtLink>
          </Button>
          <Button v-else-if="canWrite" variant="outline" size="sm" class="h-8 gap-1.5" as-child>
            <NuxtLink :to="`/auth/login?redirect=/board/${config.id}/page/${page}`">
              <LogInIcon class="size-3.5" /> {{ t("account.login") }}
            </NuxtLink>
          </Button>
        </div>
      </header>

      <BoardListChoices class="mb-4" />

      <div class="overflow-hidden rounded-xl border border-border/80 bg-card">
        <Table class="table-fixed md:table-auto">
          <TableHeader class="hidden border-b border-border/70 bg-surface/80 md:table-header-group">
            <TableRow class="hover:bg-transparent">
              <TableHead class="w-16 text-center text-[11px] font-medium text-muted-foreground">
                {{ t("board.colRecommend") }}
              </TableHead>
              <TableHead class="text-left text-[11px] font-medium text-muted-foreground">
                {{ t("board.colTitle") }}
              </TableHead>
              <TableHead class="w-36 text-left text-[11px] font-medium text-muted-foreground">
                {{ t("board.colAuthor") }}
              </TableHead>
              <TableHead class="w-24 text-center text-[11px] font-medium text-muted-foreground">
                {{ t("board.colDate") }}
              </TableHead>
              <TableHead class="w-20 text-center text-[11px] font-medium text-muted-foreground">
                {{ t("board.colViews") }}
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow
              v-for="notice in notices"
              :key="`notice-${notice.uid}`"
              class="border-border/60 bg-surface/65 transition-colors hover:bg-accent/55"
            >
              <TableCell class="hidden text-center text-foreground md:table-cell">
                <PinIcon class="mx-auto size-3.5 text-muted-foreground" />
              </TableCell>

              <TableCell class="w-full max-w-0 whitespace-normal py-3">
                <div class="flex min-w-0 flex-col gap-1">
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      class="inline-flex shrink-0 items-center rounded bg-foreground/10 px-1.5 py-0.5 text-[11px] font-medium text-foreground"
                    >
                      {{ t("board.notice") }}
                    </span>
                    <NuxtLink
                      :to="postUrl(notice.uid)"
                      class="flex min-w-0 items-center text-foreground transition-colors hover:text-muted-foreground"
                    >
                      <span class="truncate text-sm font-semibold leading-snug">
                        {{ recoverChars(notice.title) }}
                      </span>
                      <span
                        v-if="notice.comment > 0"
                        class="nubo-meta ml-2 shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {{ notice.comment }}
                      </span>
                      <PostMarks :post="notice" class="ml-2" />
                    </NuxtLink>
                    <ReactionSummary
                      :state="{ reactions: notice.reactions, myReaction: notice.myReaction }"
                      class="shrink-0"
                    />
                  </div>

                  <div class="nubo-meta flex items-center gap-2 md:hidden">
                    <span>{{ recoverChars(notice.writer.name) }}</span>
                    <UserMemo :user="notice.writer" />
                    <span>·</span>
                    <span>{{ date(notice.submitted) }}</span>
                    <span>·</span>
                    <span>{{ t("board.views") }} {{ num(notice.hit) }}</span>
                  </div>
                </div>
              </TableCell>

              <TableCell class="hidden md:table-cell">
                <div class="flex items-center gap-2">
                  <Avatar class="size-6 border border-border/70">
                    <AvatarImage :src="notice.writer.profile" />
                    <AvatarFallback class="text-[10px]">{{ notice.writer.name[0] }}</AvatarFallback>
                  </Avatar>
                  <span class="truncate text-xs text-foreground/90">{{
                    recoverChars(notice.writer.name)
                  }}</span>
                  <UserMemo :user="notice.writer" />
                </div>
              </TableCell>

              <TableCell class="nubo-meta hidden text-center md:table-cell">
                {{ date(notice.submitted) }}
              </TableCell>

              <TableCell class="nubo-meta hidden text-center md:table-cell">
                {{ num(notice.hit) }}
              </TableCell>
            </TableRow>

            <TableRow
              v-for="post in posts"
              :key="post.uid"
              class="border-border/60 transition-colors hover:bg-accent/45"
            >
              <TableCell class="nubo-meta hidden text-center md:table-cell">
                <span :class="post.like > 0 ? 'font-medium text-foreground' : 'text-muted-foreground/50'">
                  {{ post.like }}
                </span>
              </TableCell>

              <TableCell class="w-full max-w-0 whitespace-normal py-3">
                <div class="flex min-w-0 flex-col gap-1">
                  <div class="flex min-w-0 items-center gap-2">
                    <span
                      v-if="config.useCategory && post.category.name"
                      class="hidden shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex"
                    >
                      {{ recoverChars(post.category.name) }}
                    </span>
                    <LockIcon
                      v-if="post.status === STATUS.SECRET"
                      class="size-3.5 shrink-0 text-muted-foreground"
                    />
                    <NuxtLink
                      :to="postUrl(post.uid)"
                      class="flex min-w-0 items-center text-foreground transition-colors hover:text-muted-foreground"
                    >
                      <span class="truncate text-sm font-medium leading-snug">
                        {{ recoverChars(post.title) }}
                      </span>
                      <span
                        v-if="post.comment > 0"
                        class="nubo-meta ml-2 shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {{ post.comment }}
                      </span>
                      <PostMarks :post="post" class="ml-2" />
                    </NuxtLink>
                    <ReactionSummary
                      :state="{ reactions: post.reactions, myReaction: post.myReaction }"
                      class="shrink-0"
                    />
                  </div>

                  <div class="nubo-meta flex items-center gap-2 md:hidden">
                    <span v-if="config.useCategory && post.category.name" class="sm:hidden">
                      {{ recoverChars(post.category.name) }} ·
                    </span>
                    <span>{{ recoverChars(post.writer.name) }}</span>
                    <UserMemo :user="post.writer" />
                    <span>·</span>
                    <span>{{ date(post.submitted) }}</span>
                    <span>·</span>
                    <span>{{ t("board.views") }} {{ num(post.hit) }}</span>
                  </div>
                </div>
              </TableCell>

              <TableCell class="hidden md:table-cell">
                <div class="flex items-center gap-2">
                  <Avatar class="size-6 border border-border/70">
                    <AvatarImage :src="post.writer.profile" />
                    <AvatarFallback class="text-[10px]">{{ post.writer.name[0] }}</AvatarFallback>
                  </Avatar>
                  <span class="truncate text-xs text-muted-foreground">{{
                    recoverChars(post.writer.name)
                  }}</span>
                  <UserMemo :user="post.writer" />
                </div>
              </TableCell>

              <TableCell class="nubo-meta hidden text-center md:table-cell">
                {{ date(post.submitted) }}
              </TableCell>

              <TableCell class="nubo-meta hidden text-center md:table-cell">
                {{ num(post.hit) }}
              </TableCell>
            </TableRow>

            <TableRow v-if="posts.length === 0 && notices.length === 0">
              <TableCell colspan="5" class="py-16 text-center text-sm text-muted-foreground">
                {{ t("board.noPosts") }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <BoardListFooter class="mt-8 pt-2" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { LockIcon, LogInIcon, PenLineIcon, PinIcon, SettingsIcon } from "lucide-vue-next"
import BoardListChoices from "~/components/board/list/BoardListChoices.vue"
import BoardListFooter from "~/components/board/list/BoardListFooter.vue"
import PostMarks from "~/components/board/list/PostMarks.vue"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table"
import { useNuboListContext } from "~/providers/contexts/list"
import { STATUS } from "~/types/board"

const { t } = useI18n()
const { canWrite, config, isAdmin, isLoggedIn, notices, page, postUrl, posts } = useNuboListContext()


</script>
