import { useState } from 'react'
import Button from '../common/Button.jsx'
import CommentForm from './CommentForm.jsx'
import DateText from '../common/DateText.jsx'
import styles from './styles/CommentItem.module.css'

export default function CommentItem({ comment, isAuthor, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const edited = comment.updatedAt && comment.updatedAt !== comment.createdAt

  const handleUpdate = async (body) => {
    if (body === comment.body) {
      setEditing(false)
      return
    }
    await onUpdate(comment.id, body)
    setEditing(false)
  }

  const handleDelete = async () => {
    setDeleting(true)
    setDeleteError('')
    try {
      await onDelete(comment.id)
    } catch (error) {
      setDeleteError(error.message)
      setDeleting(false)
    }
  }

  return (
    <li className={styles.item}>
      <div className={styles.head}>
        <span className={styles.author}>
          <span className={`${styles.avatar} caption2 bold`} aria-hidden="true">
            {comment.author.nickname?.slice(0, 1)}
          </span>
          <span className="label1 bold">{comment.author.nickname}</span>
          <DateText value={comment.createdAt} withTime className={`${styles.date} caption1`} />
          {edited && <span className={`${styles.date} caption1`}>(수정됨)</span>}
        </span>

        {isAuthor && !editing && !confirming && (
          <span className={styles.actions}>
            <Button variant="text" size="small" onClick={() => setEditing(true)}>
              수정
            </Button>
            <Button variant="text" size="small" onClick={() => setConfirming(true)}>
              삭제
            </Button>
          </span>
        )}
      </div>

      {editing ? (
        <CommentForm
          initialBody={comment.body}
          submitLabel="수정 완료"
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <p className={`${styles.body} body2-reading`}>{comment.body}</p>
      )}

      {confirming && (
        <div className={styles.confirm} role="alertdialog" aria-label="댓글 삭제 확인">
          <span className="label1">
            이 댓글을 삭제할까요?
            {deleteError && (
              <span className={`${styles.error} caption1`} role="alert">
                {deleteError}
              </span>
            )}
          </span>
          <span className={styles.actions}>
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
          </span>
        </div>
      )}
    </li>
  )
}
