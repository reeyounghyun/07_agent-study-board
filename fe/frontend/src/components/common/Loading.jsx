import styles from './styles/Loading.module.css'

export default function Loading({ message = '불러오는 중...' }) {
  return (
    <div className={styles.loading} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span className="body2">{message}</span>
    </div>
  )
}
