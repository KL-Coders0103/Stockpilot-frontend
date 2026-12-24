import type { InputHTMLAttributes } from 'react'
import styles from './Shared.module.css'

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={styles.input} {...props} />
}
