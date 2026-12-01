import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.js'
import Button from '../common/Button.jsx'
import LogoMark from './LogoMark.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import styles from './styles/Header.module.css'

export default function Header() {
  const { member, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/posts')
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/posts" className={styles.logo}>
          <LogoMark />
          <span className="headline1 bold">복습노트</span>
          <span className={`${styles.logoSub} caption1 medium`}>ReviewHub</span>
        </Link>

        <nav className={styles.nav} aria-label="주 메뉴">
          <NavLink
            to="/posts"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''} label1 bold`
            }
          >
            학습 게시글
          </NavLink>
        </nav>

        <div className={styles.actions}>
          {member && (
            <Button size="small" to="/posts/new">
              새 학습글 작성
            </Button>
          )}
          <div className={styles.account}>
            {member ? (
              <>
                <span className={`${styles.nickname} label1 bold`}>{member.nickname}</span>
                <span className={styles.divider} aria-hidden="true" />
                <button
                  type="button"
                  className={`${styles.textAction} label1 medium`}
                  onClick={handleLogout}
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link to="/login" className={`${styles.textAction} label1 medium`}>
                로그인
              </Link>
            )}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
