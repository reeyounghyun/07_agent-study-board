import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import {
  COMMENT_PAGE_SIZE,
  createComment,
  deleteComment,
  getComments,
  updateComment,
} from '../../api/comments.js'
import { useAuth } from '../auth/AuthContext.js'
import CommentForm from './CommentForm.jsx'
import CommentItem from './CommentItem.jsx'
import ErrorMessage from '../common/ErrorMessage.jsx'
import Loading from '../common/Loading.jsx'
import Pagination from '../common/Pagination.jsx'
import styles from './styles/CommentSection.module.css'

export default function CommentSection({ postId }) {
  const { member } = useAuth()
  const location = useLocation()

  const [page, setPage] = useState(1)
  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${postId}|${page}|${reloadCount}`
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getComments(postId, { page, signal: controller.signal })
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, data: null, error })
      })
    return () => controller.abort()
  }, [postId, page, requestKey])

  const reload = () => setReloadCount((n) => n + 1)
  const loading = result.key !== requestKey
  const { data, error } = result
  const total = data?.totalElements

  const handleCreate = async (body) => {
    await createComment(postId, { authorId: member.id, body })
    const lastPage = Math.max(1, Math.ceil(((total ?? 0) + 1) / COMMENT_PAGE_SIZE))
    if (page === lastPage) reload()
    else setPage(lastPage)
  }

  const handleUpdate = async (commentId, body) => {
    await updateComment(commentId, body)
    reload()
  }

  const handleDelete = async (commentId) => {
    await deleteComment(commentId)
    if (data.items.length === 1 && page > 1) setPage(page - 1)
    else reload()
  }

  let list
  if (loading && !data) {
    list = <Loading message="댓글을 불러오는 중..." />
  } else if (error) {
    list = <ErrorMessage message={error.message} onRetry={reload} />
  } else if (data.items.length === 0) {
    list = <p className={`${styles.empty} body2`}>아직 댓글이 없습니다. 첫 댓글을 남겨 보세요.</p>
  } else {
    list = (
      <ul className={`${styles.list} ${loading ? styles.stale : ''}`}>
        {data.items.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            isAuthor={member?.id === comment.author.id}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    )
  }

  return (
    <section className={styles.section} aria-labelledby="comments-title">
      <h2 id="comments-title" className={`${styles.title} headline1 bold`}>
        댓글
        {total !== undefined && <span className={`${styles.count} label1`}>{total}</span>}
      </h2>

      {member ? (
        <CommentForm onSubmit={handleCreate} />
      ) : (
        <p className={`${styles.loginPrompt} label1`}>
          댓글을 남기려면
          <Link to="/login" state={{ from: location.pathname }}>
            로그인
          </Link>
          하세요.
        </p>
      )}

      {list}

      {data && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onChange={(next) => setPage(next)}
        />
      )}
    </section>
  )
}
