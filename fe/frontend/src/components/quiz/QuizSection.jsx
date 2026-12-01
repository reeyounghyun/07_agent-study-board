import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { createQuizzes, getQuizzes } from '../../api/quizzes.js'
import { useAuth } from '../auth/AuthContext.js'
import Button from '../common/Button.jsx'
import ErrorMessage from '../common/ErrorMessage.jsx'
import Loading from '../common/Loading.jsx'
import QuizItem from './QuizItem.jsx'
import styles from './styles/QuizSection.module.css'

const COUNT_OPTIONS = [1, 2, 3, 4, 5]
const DEFAULT_COUNT = 3

export default function QuizSection({ postId }) {
  const { member } = useAuth()
  const location = useLocation()

  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${postId}|${reloadCount}`
  const [result, setResult] = useState({ key: null, quizzes: [], error: null })

  const [count, setCount] = useState(DEFAULT_COUNT)
  const [creating, setCreating] = useState(false)
  const [createMessage, setCreateMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    const controller = new AbortController()
    getQuizzes(postId, { signal: controller.signal })
      .then((quizzes) => setResult({ key: requestKey, quizzes, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, quizzes: [], error })
      })
    return () => controller.abort()
  }, [postId, requestKey])

  const loading = result.key !== requestKey
  const { quizzes, error } = result

  const handleCreate = async () => {
    setCreating(true)
    setCreateMessage({ type: '', text: '' })
    try {
      const created = await createQuizzes(postId, count)
      setResult((prev) => ({ ...prev, quizzes: [...prev.quizzes, ...created] }))
      setCreateMessage({
        type: 'info',
        text:
          created.length < count
            ? `${count}개를 요청했지만 ${created.length}개가 만들어졌습니다.`
            : `${created.length}개의 문제가 추가되었습니다.`,
      })
    } catch (requestError) {
      setCreateMessage({ type: 'error', text: requestError.message })
    } finally {
      setCreating(false)
    }
  }

  let list
  if (loading) {
    list = <Loading message="퀴즈를 불러오는 중..." />
  } else if (error) {
    list = <ErrorMessage message={error.message} onRetry={() => setReloadCount((n) => n + 1)} />
  } else if (quizzes.length === 0) {
    list = (
      <p className={`${styles.empty} body2`}>
        아직 퀴즈가 없습니다. {member ? 'AI 로 퀴즈를 만들어 보세요.' : ''}
      </p>
    )
  } else {
    list = (
      <ol className={styles.list}>
        {quizzes.map((quiz, index) => (
          <QuizItem key={quiz.id} quiz={quiz} number={index + 1} />
        ))}
      </ol>
    )
  }

  return (
    <section className={styles.section} aria-labelledby="quiz-title">
      <div className={styles.head}>
        <div className={styles.titleBox}>
          <h2 id="quiz-title" className={`${styles.title} headline1 bold`}>
            학습 확인 퀴즈
            {!loading && !error && (
              <span className={`${styles.count} label1`}>{quizzes.length}</span>
            )}
          </h2>
          <p className={`${styles.description} caption1`}>
            답안을 입력하면 AI 가 채점하고 피드백을 줍니다.
          </p>
        </div>

        {member && (
          <div className={styles.create}>
            <label className={`${styles.countLabel} label2`}>
              문제 수
              <select
                className={`${styles.countSelect} label1`}
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
                disabled={creating}
              >
                {COUNT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}개
                  </option>
                ))}
              </select>
            </label>
            <Button size="small" onClick={handleCreate} disabled={creating}>
              {creating ? '만드는 중...' : 'AI 퀴즈 생성'}
            </Button>
          </div>
        )}
      </div>

      {creating && (
        <p className={`${styles.status} label1`} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          AI 가 문제를 만들고 있습니다. 잠시만 기다려 주세요.
        </p>
      )}
      {!creating && createMessage.text && (
        <p
          className={`${createMessage.type === 'error' ? styles.error : styles.info} label1`}
          role={createMessage.type === 'error' ? 'alert' : 'status'}
        >
          {createMessage.text}
        </p>
      )}

      {!member && (
        <p className={`${styles.loginPrompt} caption1`}>
          퀴즈를 새로 만들려면
          <Link to="/login" state={{ from: location.pathname }}>
            로그인
          </Link>
          하세요. 문제 풀이와 채점은 로그인 없이 할 수 있습니다.
        </p>
      )}

      {list}
    </section>
  )
}
