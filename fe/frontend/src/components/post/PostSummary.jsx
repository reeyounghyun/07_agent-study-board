import { useState } from 'react'
import { summarizePost } from '../../api/posts.js'
import Button from '../common/Button.jsx'
import styles from './styles/PostSummary.module.css'

export default function PostSummary({ postId }) {
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSummarize = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await summarizePost(postId)
      setSummary(data.summary)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={styles.card} aria-labelledby="post-summary-title">
      <div className={styles.head}>
        <h2 id="post-summary-title" className="headline2 bold">
          AI 핵심 요약
        </h2>
        <p className={`${styles.description} caption1`}>
          AI 가 이 글의 핵심을 짧게 정리합니다.
        </p>
      </div>

      {loading && (
        <p className={`${styles.status} label1`} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          요약하는 중입니다. 잠시만 기다려 주세요.
        </p>
      )}

      {!loading && error && (
        <p className={`${styles.error} label1`} role="alert">
          {error}
        </p>
      )}

      {!loading && summary && <p className={`${styles.summary} body2-reading`}>{summary}</p>}

      <Button
        variant={summary ? 'secondary' : 'primary'}
        size="small"
        onClick={handleSummarize}
        disabled={loading}
      >
        {summary ? 'AI 요약 다시 생성' : 'AI 요약 생성'}
      </Button>
    </section>
  )
}
