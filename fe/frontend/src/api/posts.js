import client from './client.js'

export const POST_PAGE_SIZE = 9

export async function getPosts({ page = 1, size = POST_PAGE_SIZE, categoryId, signal } = {}) {
  const params = { page: page - 1, size }
  if (categoryId) {
    params.categoryId = categoryId
  }

  const data = await client.get('/posts', { params, signal })
  return {
    items: data.items,
    page: data.page + 1,
    size: data.size,
    totalElements: data.totalElements,
    totalPages: Math.ceil(data.totalElements / data.size),
  }
}

export function getPost(postId, { signal } = {}) {
  return client.get(`/posts/${postId}`, { signal })
}

export function createPost({ title, content, categoryId, referenceUrl, authorId }) {
  return client.post('/posts', { title, content, categoryId, referenceUrl, authorId })
}

export function updatePost(postId, changes) {
  return client.patch(`/posts/${postId}`, changes)
}

export function deletePost(postId) {
  return client.delete(`/posts/${postId}`)
}

export function summarizePost(postId) {
  return client.post(`/posts/${postId}/summary`)
}
