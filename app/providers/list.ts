import type { Search } from "~/types/board"
import type { NuboListContext } from "./contexts/list"

export const useListProvider = (): NuboListContext => {
  const board = useBoardStore()
  const auth = useAuthStore()

  return {
    notices: computed(() =>
      board.list.notices.filter((post) => !board.list.blackList.includes(post.writer.uid)),
    ),
    posts: computed(() =>
      board.list.posts.filter((post) => !board.list.blackList.includes(post.writer.uid)),
    ),
    userBlackList: computed(() => board.list.blackList),
    config: computed(() => board.list.config),
    isAdmin: computed(() => board.list.isAdmin),
    isLoggedIn: computed(() => auth.isLoggedIn),
    canWrite: computed(() => canWriteOn(board.list.config, auth.user, board.list.isAdmin)),
    page: computed(() => board.page),
    pageCount: computed(() =>
      boardPageCount(board.list.totalPostCount, board.list.config.rowCount, board.list.notices.length),
    ),
    totalPostCount: computed(() => board.list.totalPostCount),
    choice: computed(() => board.choice),
    option: computed({ get: () => board.option, set: (val: Search) => (board.option = val) }),
    keyword: computed({ get: () => board.keyword, set: (val: string) => (board.keyword = val) }),
    searchPost: () => board.searchPost(),
    setPagingUrl: (targetPage: number) => board.setPagingUrl(targetPage),
    choiceUrl: (next) => board.choiceUrl(next),
    postUrl: (postUid) =>
      withQuery(`/board/${board.list.config.id}/${postUid}`, { page: String(board.page), ...boardChoiceToQuery(board.choice) }),
  }
}
