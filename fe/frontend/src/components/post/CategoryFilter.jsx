import styles from './styles/CategoryFilter.module.css'

export default function CategoryFilter({ categories, selectedId, onSelect }) {
  const options = [{ id: '', name: '전체' }, ...categories]

  return (
    <div className={styles.filter} role="group" aria-label="카테고리">
      {options.map((category) => {
        const selected = String(category.id) === String(selectedId)
        return (
          <button
            key={category.id || 'all'}
            type="button"
            className={`${styles.option} ${selected ? styles.selected : ''} label1 medium`}
            aria-pressed={selected}
            onClick={() => onSelect(String(category.id))}
          >
            {category.name}
          </button>
        )
      })}
    </div>
  )
}
