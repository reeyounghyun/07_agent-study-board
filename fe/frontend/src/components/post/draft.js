// 글쓰기 임시 저장. 같은 브라우저(localStorage)에서만 유지된다.

const PREFIX = 'draft:post'

export function draftKey(memberId, postId) {
  return `${PREFIX}:${memberId}:${postId ?? 'new'}`
}

export function readDraft(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeDraft(key, values) {
  try {
    localStorage.setItem(key, JSON.stringify({ values, savedAt: new Date().toISOString() }))
    return true
  } catch {
    return false
  }
}

export function removeDraft(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다.
  }
}

export function sameValues(a, b) {
  return (
    a.title === b.title &&
    a.categoryId === b.categoryId &&
    a.referenceUrl === b.referenceUrl &&
    a.content === b.content
  )
}
