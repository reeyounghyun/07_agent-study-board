import styles from './styles/LogoMark.module.css'

export default function LogoMark({ size = 'small', className = '' }) {
  return (
    <span className={`${styles.mark} ${styles[size]} ${className}`} aria-hidden="true">
      <svg className={styles.icon} viewBox="0 0 24 24">
        <path d="M12 6.6C10.4 5.4 8 4.8 4 5v12.8c4-.2 6.4.4 8 1.6 1.6-1.2 4-1.8 8-1.6V5c-4-.2-6.4.4-8 1.6z" />
        <path d="M12 6.6v12.8" />
        <path d="M6.8 9h2.6M6.8 12h2.6M14.6 9h2.6M14.6 12h2.6" />
      </svg>
    </span>
  )
}
