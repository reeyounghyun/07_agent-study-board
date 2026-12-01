import { Outlet } from 'react-router'
import Header from './Header.jsx'
import styles from './styles/Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
