import type { HTMLAttributes, PropsWithChildren } from 'react'
import styles from './Shared.module.css'

type AlertTone = 'info' | 'success' | 'warning' | 'error'

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone
}

export function Alert({
  children,
  tone = 'info',
  ...props
}: PropsWithChildren<AlertProps>) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={styles.alert}
      data-tone={tone}
      {...props}
    >
      {children}
    </div>
  )
}
