import LogoMark from '../layout/LogoMark.jsx'
import styles from './styles/AuthCard.module.css'

export default function AuthCard({ title, description, notice, error, footer, children }) {
  return (
    <div className={styles.wrapper}>
      <section className={styles.card}>
        <div className={styles.head}>
          <LogoMark size="large" className={styles.mark} />
          <h1 className="title3 bold">{title}</h1>
          {description && <p className={`${styles.description} body2`}>{description}</p>}
        </div>

        {notice && (
          <p className={`${styles.notice} label1`} role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className={`${styles.error} label1`} role="alert">
            {error}
          </p>
        )}

        {children}

        {footer && <p className={`${styles.footer} label1`}>{footer}</p>}
      </section>
    </div>
  )
}
