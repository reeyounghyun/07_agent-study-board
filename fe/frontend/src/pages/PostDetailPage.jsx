import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { deletePost, getPost } from '../api/posts.js'
import { useAuth } from '../components/auth/AuthContext.js'
import Button from '../components/common/Button.jsx'
import CommentSection from '../components/comment/CommentSection.jsx'
import DateText from '../components/common/DateText.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import Loading from '../components/common/Loading.jsx'
import MarkdownView from '../components/markdown/MarkdownView.jsx'
import PostSummary from '../components/post/PostSummary.jsx'
import QuizSection from '../components/quiz/QuizSection.jsx'
import styles from './styles/PostDetailPage.module.css'

export default function PostDetailPage() {
  const { postId } = useParams()
  const { member } = useAuth()
  const navigate = useNavigate()

  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${postId}|${reloadCount}`
  const [result, setResult] = useState({ key: null, post: null, error: null })

  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getPost(postId, { signal: controller.signal })
      .then((post) => setResult({ key: requestKey, post, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, post: null, error })
      })
    return () => controller.abort()
  }, [postId, requestKey])

  const backLink = (
    <Link to="/posts" className={`${styles.back} label1 medium`}>
      ← 학습 게시글로 돌아가기
    </Link>
  )

  if (result.key !== requestKey) {
    return (
      <div className={styles.page}>
        {backLink}
        <Loading message="게시글을 불러오는 중..." />
      </div>
    )
  }

  if (result.error) {
    return (
      <div className={styles.page}>
        {backLink}
        {result.error.status === 404 ? (
          <EmptyState
            title="게시글을 찾을 수 없습니다"
            description="삭제되었거나 주소가 잘못되었습니다."
            action={<Button to="/posts">목록으로</Button>}
          />
        ) : (
          <ErrorMessage
            message={result.error.message}
            onRetry={() => setReloadCount((n) => n + 1)}
          />
        )}
      </div>
    )
  }

  const { post } = result
  const isAuthor = member?.id === post.author.id
  const edited = post.updatedAt && post.updatedAt !== post.createdAt

  const handleDelete = async () => {
    setDeleting(true)
    setDeleteError('')
    try {
      await deletePost(post.id)
      navigate('/posts', { replace: true })
    } catch (error) {
      setDeleteError(error.message)
      setDeleting(false)
    }
  }

  return (
    <div className={styles.page}>
      {backLink}

      <div className={styles.layout}>
        <div className={styles.main}>
          <article className={styles.article}>
            <div className={styles.topRow}>
              <span className={`${styles.category} caption1 medium`}>{post.category.name}</span>
              {isAuthor && (
                <div className={styles.actions}>
                  <Button variant="secondary" size="small" to={`/posts/${post.id}/edit`}>
                    수정
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    className={styles.danger}
                    onClick={() => setConfirming(true)}
                    disabled={confirming}
                  >
                    삭제
                  </Button>
                </div>
              )}
            </div>

            {confirming && (
              <div className={styles.confirm} role="alertdialog" aria-labelledby="delete-title">
                <div>
                  <p id="delete-title" className="label1 bold">
                    이 글을 삭제할까요?
                  </p>
                  <p className={`${styles.confirmText} caption1`}>
                    댓글과 퀴즈도 함께 삭제되며 되돌릴 수 없습니다.
                  </p>
                  {deleteError && (
                    <p className={`${styles.confirmError} caption1`} role="alert">
                      {deleteError}
                    </p>
                  )}
                </div>
                <div className={styles.confirmActions}>
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => {
                      setConfirming(false)
                      setDeleteError('')
                    }}
                    disabled={deleting}
                  >
                    취소
                  </Button>
                  <Button
                    size="small"
                    className={styles.dangerSolid}
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? '삭제 중...' : '삭제'}
                  </Button>
                </div>
              </div>
            )}

            <h1 className={`${styles.title} title2 bold`}>{post.title}</h1>

            <div className={styles.meta}>
              <span className={styles.author}>
                <span className={`${styles.avatar} label2 bold`} aria-hidden="true">
                  {post.author.nickname?.slice(0, 1)}
                </span>
                <span className="label1 bold">{post.author.nickname}</span>
              </span>
              <span className={`${styles.dates} caption1`}>
                <span>
                  작성 <DateText value={post.createdAt} withTime />
                </span>
                {edited && (
                  <span>
                    수정 <DateText value={post.updatedAt} withTime />
                  </span>
                )}
              </span>
            </div>

            {post.referenceUrl && (
              <p className={`${styles.reference} label1`}>
                참고 링크
                <a href={post.referenceUrl} target="_blank" rel="noopener noreferrer">
                  {post.referenceUrl}
                </a>
              </p>
            )}

            <MarkdownView text={post.content} className="body1-reading" />
          </article>

          <QuizSection key={`quiz-${post.id}`} postId={post.id} />

          <CommentSection key={post.id} postId={post.id} />
        </div>

        <aside className={styles.side}>
          <PostSummary key={post.id} postId={post.id} />
        </aside>
      </div>
    </div>
  )
}
