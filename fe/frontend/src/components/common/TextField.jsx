import { useId } from 'react'
import styles from './styles/TextField.module.css'

export default function TextField({
  label,
  error,
  hint,
  multiline = false,
  id,
  className = '',
  ...rest
}) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const messageId = `${fieldId}-message`
  const message = error || hint
  const Field = multiline ? 'textarea' : 'input'

  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={`${styles.label} label1 medium`}>
          {label}
        </label>
      )}
      <Field
        id={fieldId}
        className={`${styles.field} ${multiline ? styles.multiline : ''} ${error ? styles.invalid : ''} body1`}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        {...rest}
      />
      {message && (
        <p id={messageId} className={`${error ? styles.error : styles.hint} caption1`}>
          {message}
        </p>
      )}
    </div>
  )
}
