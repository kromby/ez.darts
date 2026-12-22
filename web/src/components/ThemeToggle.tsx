import { useTranslation } from 'react-i18next'
import { toggleTheme } from '../theme/theme'
import { useTheme } from '../theme/useTheme'
import styles from './ThemeToggle.module.css'

type Props = {
  /** Compact 44×44 button for the header, or labelled row for the game menu. */
  variant?: 'icon' | 'menu'
}

function ThemeToggle({ variant = 'icon' }: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  const isChristmas = theme === 'christmas'
  const label = t('settings.christmasTheme')

  return (
    <button
      type="button"
      className={variant === 'menu' ? styles.menuButton : styles.iconButton}
      aria-pressed={isChristmas}
      aria-label={variant === 'icon' ? label : undefined}
      title={variant === 'icon' ? label : undefined}
      onClick={() => toggleTheme()}
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3 7.5 10h2.3L6 16h3.2L5 20h14l-4.2-4H18l-3.8-6h2.3L12 3Z" />
        <path d="M12 20v2" />
      </svg>
      {variant === 'menu' && <span>{label}</span>}
    </button>
  )
}

export default ThemeToggle
