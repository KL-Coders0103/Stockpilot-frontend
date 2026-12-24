import styles from './Shared.module.css'

export function Spinner() {
  return <span className={styles.spinner} aria-label="Loading" role="status" />
}
