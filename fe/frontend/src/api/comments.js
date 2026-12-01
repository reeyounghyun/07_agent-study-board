import client from './client.js'

export const COMMENT_PAGE_SIZE = 10

export async function getComments(postId, { page = 1, size = COMMENT_PAGE_SIZE, signal } = {}) {
  const data = await client.get(`/posts/${postId}/comments`, {
    params: { page: page - 1, size },
    signal,
  })
  return {
    items: data.items,
    page: data.page + 1,
    size: data.size,
    totalElements: data.totalElements,
    totalPages: Math.ceil(data.totalElements / data.size),
  }
}

export function createComment(postId, { authorId, body }) {
  return client.post(`/posts/${postId}/comments`, { authorId, body })
}

// 서버가 요청 본문 전체를 문자열로 받는다. JSON 으로 보내면 따옴표까지 저장된다.
export function updateComment(commentId, body) {
  return client.patch(`/comments/${commentId}`, body, {
    headers: { 'Content-Type': 'text/plain' },
  })
}

export function deleteComment(commentId) {
  return client.delete(`/comments/${commentId}`)
}
