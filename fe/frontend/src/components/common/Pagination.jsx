import styles from './styles/Pagination.module.css'

const VISIBLE_COUNT = 5

function ChevronIcon({ direction }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'} />
    </svg>
  )
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) {
    return null
  }

  const start = Math.max(1, Math.min(page - 2, totalPages - VISIBLE_COUNT + 1))
  const end = Math.min(totalPages, start + VISIBLE_COUNT - 1)
  const pages = []
  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }

  return (
    <nav className={styles.pagination} aria-label="페이지 이동">
      <button
        type="button"
        className={styles.item}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="이전 페이지"
      >
        <ChevronIcon direction="left" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`${styles.item} ${p === page ? styles.active : ''} label1 medium`}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className={styles.item}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="다음 페이지"
      >
        <ChevronIcon direction="right" />
      </button>
    </nav>
  )
}
