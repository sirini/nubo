<template>
  <BoardRefused v-if="board.listError" :message="board.listError" />
  <div v-else class="contents">
    <BoardNote :content="board.list.config.header" />
    <component :is="selectedSkin" />
    <BoardNote :content="board.list.config.footer" />
    <BoardManager v-if="board.list.isAdmin" />
  </div>
</template>

<script setup lang="ts">
import BoardNote from "~/components/board/BoardNote.vue"
import BoardRefused from "~/components/board/BoardRefused.vue"
import BoardManager from "~/components/board/manage/BoardManager.vue"
import { nuboListKey } from "~/providers/contexts/list"
import { useListProvider } from "~/providers/list"
import { BOARD_PREFIX, SEARCH, type Search } from "~/types/board"

const route = useRoute()
const board = useBoardStore()

// 거래 조건은 주소의 query로 넘어오므로 query만 바뀌어도 목록을 다시 불러온다.
definePageMeta({ key: (route) => route.fullPath.split("#")[0] || route.path })

const boardId = computed(() => route.params.id as string)
const page = computed(() => parseInt(route.params.page as string, 10))
const option = computed(() => route.params.option as string)
const keyword = computed(() => route.params.keyword as string)

const options: Record<string, number> = {
  title: SEARCH.TITLE,
  all: SEARCH.TITLE_CONTENT,
  content: SEARCH.CONTENT,
  writer: SEARCH.WRITER,
  tag: SEARCH.TAG,
  imagedesc: SEARCH.IMAGEDESC,
  comment: SEARCH.COMMENT,
}

// 게시판 타입에 따른 목록 미지원 시 기본 목록 스킨 출력
const selectedSkin = computed(() => {
  const skinName = board.list.config.skinKey || "nubo-minimal-board"
  const boardType = BOARD_PREFIX[board.list.config.type]
  return resolveSkinComponent(skinName, `${boardType}List`, "DefaultList")
})

board.page = page.value > 0 ? page.value : 1
board.option = (options[option.value] || SEARCH.TITLE) as Search
board.keyword = decodeURIComponent(keyword.value)

await board.getInitList(boardId.value, route.query)
if (board.listError && import.meta.server) setResponseStatus(useRequestEvent()!, 403)

const event = useRequestEvent()
// 덜 찾은 화면은 다른 방문자에게 다시 보내지 않는다.
if (event && board.list.isSearching) event.context.unfinishedPage = true

const search = new AbortController()
onMounted(() => void board.continueSearch(boardId.value, search.signal))
onBeforeUnmount(() => search.abort())

provide(nuboListKey, useListProvider())
</script>
