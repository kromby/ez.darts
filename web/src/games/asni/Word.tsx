import { useTranslation } from 'react-i18next'
import styles from './Asni.module.css'
import { WORD, spelt } from './rules'

/**
 * The whole word, with the letters a side has lit up and the rest faint,
 * and the letters in words for screen readers.
 */
function Word({ letters }: { letters: number }) {
  const { t } = useTranslation()
  return (
    <span className={styles.word}>
      {/* Every letter of the word is different, so it is its own key. */}
      {[...WORD].map((letter, index) => (
        <span
          key={letter}
          className={styles.letter}
          data-on={index < letters || undefined}
          aria-hidden="true"
        >
          {letter}
        </span>
      ))}
      <span className="sr-only">
        {t('asni.letters', { count: letters, word: spelt(letters) })}
      </span>
    </span>
  )
}

export default Word
