// 글을 고치기 전의 내용. 목록에서는 content가 비어 있다.
export type PostRevision = { uid: number; title: string; content: string; editor: { uid: number; name: string }; created: number }
