import { useState } from 'react'
import { applyTheme, getStoredTheme } from './theme.js'
import styles from './styles/ThemeToggle.module.css'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getStoredTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'dark' ? '다크 모드로 전환' : '라이트 모드로 전환'

  const handleClick = () => {
    applyTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className={`${styles.toggle} label1`}
      onClick={handleClick}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  )
}
