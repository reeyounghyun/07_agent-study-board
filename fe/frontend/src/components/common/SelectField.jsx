import { useId } from 'react'
import styles from './styles/SelectField.module.css'

export default function SelectField({ label, error, id, children, className = '', ...rest }) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const messageId = `${fieldId}-message`

  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={`${styles.label} label1 medium`}>
          {label}
        </label>
      )}
      <select
        id={fieldId}
        className={`${styles.field} ${error ? styles.invalid : ''} body1`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? messageId : undefined}
        {...rest}
      >
        {children}
      </select>
      {error && (
        <p id={messageId} className={`${styles.error} caption1`}>
          {error}
        </p>
      )}
    </div>
  )
}
