import Button from './Button.jsx'
import styles from './styles/ErrorMessage.module.css'

export default function ErrorMessage({ message = '문제가 생겼습니다.', onRetry }) {
  return (
    <div className={styles.error} role="alert">
      <p className={`${styles.message} body1 medium`}>{message}</p>
      {onRetry && (
        <Button variant="secondary" size="small" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}
