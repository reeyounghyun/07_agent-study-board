import { useState } from 'react'
import { gradeQuiz } from '../../api/quizzes.js'
import Button from '../common/Button.jsx'
import TextField from '../common/TextField.jsx'
import styles from './styles/QuizItem.module.css'

const ANSWER_MIN = 2
const ANSWER_MAX = 500

export default function QuizItem({ quiz, number }) {
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState(null)
  const [revealed, setRevealed] = useState(false)

  // 서버는 2자 미만 답안을 채점하지 않는다. 정답이 그보다 짧으면 채점할 수 없으므로 정답 보기만 제공한다.
  // 정답은 길이만 확인하고, 사용자가 "정답 보기"를 누르기 전에는 화면에 그리지 않는다.
  const ungradable = quiz.answer.trim().length < ANSWER_MIN

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmed = answer.trim()
    if (trimmed.length < ANSWER_MIN) {
      setError(`답안을 ${ANSWER_MIN}자 이상 입력하세요.`)
      return
    }
    if (trimmed.length > ANSWER_MAX) {
      setError(`답안은 ${ANSWER_MAX}자 이하로 입력하세요.`)
      return
    }

    setGrading(true)
    setError('')
    try {
      const data = await gradeQuiz(quiz.id, trimmed)
      setResult(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setGrading(false)
    }
  }

  const handleRetry = () => {
    setResult(null)
    setAnswer('')
    setError('')
  }

  let body
  if (ungradable) {
    body = (
      <div className={styles.result}>
        <p className={`${styles.notice} body2`}>
          이 문제는 정답이 한 글자라 채점할 수 없습니다. 정답을 떠올려 본 뒤 확인해 보세요.
        </p>
        {revealed ? (
          <dl className={styles.resultList}>
            <div>
              <dt className="caption1 bold">정답</dt>
              <dd className="body2">{quiz.answer}</dd>
            </div>
          </dl>
        ) : (
          <Button variant="secondary" size="small" onClick={() => setRevealed(true)}>
            정답 보기
          </Button>
        )}
      </div>
    )
  } else if (result) {
    body = (
      <div className={styles.result}>
        <dl className={styles.resultList}>
          <div>
            <dt className="caption1 bold">내 답안</dt>
            <dd className="body2">{answer.trim()}</dd>
          </div>
          <div>
            <dt className="caption1 bold">정답</dt>
            <dd className="body2">{result.answer}</dd>
          </div>
          {result.feedback && (
            <div>
              <dt className="caption1 bold">피드백</dt>
              <dd className={`${styles.feedback} body2-reading`}>{result.feedback}</dd>
            </div>
          )}
        </dl>
        <Button variant="secondary" size="small" onClick={handleRetry}>
          다시 풀기
        </Button>
      </div>
    )
  } else {
    body = (
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          name="answer"
          aria-label={`문제 ${number} 답안`}
          className={styles.field}
          placeholder="답안을 입력하세요"
          maxLength={ANSWER_MAX}
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value)
            setError('')
          }}
          error={error}
          disabled={grading}
        />
        <Button type="submit" size="small" className={styles.submit} disabled={grading}>
          {grading ? '채점 중...' : '채점하기'}
        </Button>
      </form>
    )
  }

  return (
    <li className={styles.item}>
      <div className={styles.head}>
        <span className={`${styles.number} label2 bold`}>문제 {number}</span>
        {result && (
          <span
            className={`${styles.badge} ${result.correct ? styles.correct : styles.wrong} caption1 bold`}
          >
            {result.correct ? '정답' : '오답'}
          </span>
        )}
        {ungradable && (
          <span className={`${styles.badge} ${styles.muted} caption1 bold`}>채점 불가</span>
        )}
      </div>

      <p className={`${styles.question} body1-reading medium`}>{quiz.question}</p>

      {body}

      {grading && (
        <p className={`${styles.status} caption1`} role="status">
          AI 가 답안을 채점하고 있습니다. 잠시만 기다려 주세요.
        </p>
      )}
    </li>
  )
}
