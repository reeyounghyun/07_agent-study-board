import { useState } from 'react'
import Button from '../common/Button.jsx'
import TextField from '../common/TextField.jsx'
import styles from './styles/CommentForm.module.css'

const COMMENT_MAX = 1000

export default function CommentForm({
  initialBody = '',
  submitLabel = '댓글 등록',
  placeholder = '이 글에 대한 생각이나 질문을 남겨 보세요',
  onSubmit,
  onCancel,
}) {
  const [body, setBody] = useState(initialBody)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!body.trim()) {
      setError('댓글 내용을 입력하세요.')
      return
    }
    if (body.length > COMMENT_MAX) {
      setError(`댓글은 ${COMMENT_MAX}자 이하로 입력하세요.`)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSubmit(body)
      if (!onCancel) setBody('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField
        name="body"
        aria-label="댓글 내용"
        multiline
        rows={3}
        className={styles.field}
        placeholder={placeholder}
        maxLength={COMMENT_MAX}
        value={body}
        onChange={(event) => {
          setBody(event.target.value)
          setError('')
        }}
        error={error}
        hint={`${body.length}/${COMMENT_MAX}`}
      />
      <div className={styles.actions}>
        {onCancel && (
          <Button variant="text" size="small" onClick={onCancel} disabled={submitting}>
            취소
          </Button>
        )}
        <Button type="submit" size="small" disabled={submitting}>
          {submitting ? '저장 중...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
