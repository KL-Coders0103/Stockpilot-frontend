import { Moon, Sun } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { useTheme } from '../../app/providers/useTheme'
import styles from './AppShell.module.css'

export function AppShell() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="StockPilot">
        <span className={styles.brand}>StockPilot</span>
      </aside>
      <main className={styles.content}>
        <header className={styles.header}>
          <span>StockPilot Foundation</span>
          <button
            className={styles.themeButton}
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </header>
        <div className={styles.page}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
