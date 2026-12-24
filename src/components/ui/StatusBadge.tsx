import type { PropsWithChildren } from 'react'
import styles from './Shared.module.css'

export function StatusBadge({
  children,
  tone = 'neutral',
}: PropsWithChildren<{ tone?: 'neutral' | 'success' | 'warning' | 'error' }>) {
  return (
    <span className={styles.statusBadge} data-tone={tone}>
      {children}
    </span>
  )
}
