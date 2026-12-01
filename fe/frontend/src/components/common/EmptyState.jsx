import styles from './styles/EmptyState.module.css'

export default function EmptyState({ title, description, action }) {
  return (
    <div className={styles.empty}>
      <p className={`${styles.title} headline1 bold`}>{title}</p>
      {description && <p className={`${styles.description} body2`}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
