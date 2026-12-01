import { useId } from 'react'
import Button from './Button.jsx'
import styles from './styles/ConfirmDialog.module.css'

export default function ConfirmDialog({
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  onConfirm,
  onCancel,
}) {
  const titleId = useId()
  const descriptionId = useId()

  return (
    <div
      className={styles.overlay}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel()
      }}
    >
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        <h2 id={titleId} className="headline1 bold">
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className={`${styles.description} body2`}>
            {description}
          </p>
        )}
        <div className={styles.actions}>
          <Button variant="secondary" size="small" onClick={onCancel} autoFocus>
            {cancelLabel}
          </Button>
          <Button size="small" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
