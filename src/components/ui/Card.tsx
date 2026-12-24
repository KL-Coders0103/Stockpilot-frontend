import type { HTMLAttributes, PropsWithChildren } from 'react'
import styles from './Shared.module.css'

export function Card({
  children,
  className = '',
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div className={`${styles.card} ${className}`} {...props}>
      {children}
    </div>
  )
}
