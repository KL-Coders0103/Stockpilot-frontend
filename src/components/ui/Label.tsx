import type { LabelHTMLAttributes, PropsWithChildren } from 'react'
import styles from './Shared.module.css'

export function Label(
  props: PropsWithChildren<LabelHTMLAttributes<HTMLLabelElement>>,
) {
  return <label className={styles.label} {...props} />
}
