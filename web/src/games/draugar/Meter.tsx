import styles from './Draugar.module.css'

type Props = {
  value: number
  max: number
  label: string
  /** Read out in place of the value, when the number says too little. */
  valueText?: string
  kind: 'unrest' | 'courage' | 'journey'
}

function Meter({ value, max, label, valueText, kind }: Props) {
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={styles.bar}
      data-kind={kind}
    >
      <span style={{ width: `${(value / max) * 100}%` }} />
    </span>
  )
}

export default Meter
