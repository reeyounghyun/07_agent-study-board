import client from './client.js'

export function getQuizzes(postId, { signal } = {}) {
  return client.get(`/posts/${postId}/quizzes`, { signal })
}

// 요청 본문은 만들 문제 개수(숫자 하나)다. 1~5, 생략하면 3개.
export function createQuizzes(postId, count) {
  return client.post(`/posts/${postId}/quizzes`, count, {
    headers: { 'Content-Type': 'application/json' },
  })
}

// 서버가 요청 본문 전체를 답안 문자열로 받는다. JSON 으로 보내면 따옴표까지 들어간다.
export function gradeQuiz(quizId, answer) {
  return client.post(`/quizzes/${quizId}/grade`, answer, {
    headers: { 'Content-Type': 'text/plain' },
  })
}
