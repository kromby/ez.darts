import type { CSSProperties, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../theme/useTheme'
import type { Celebration } from './celebration'
import {
  ChristmasGiftConfettiArtwork,
  ChristmasOrnamentHitArtwork,
  ChristmasTreeLightsArtwork,
} from './ChristmasCelebrationArtwork'
import {
  BullseyeHitArtwork,
  ChargingBullArtwork,
  FireworksArtwork,
} from './HitCelebrationArtwork'
import styles from './HitCelebration.module.css'

type Spark = {
  id: string
  dx: number
  dy: number
  delay: string
}

function buildSparks(
  count: number,
  minRadius: number,
  maxRadius: number,
  baseDelay = 0,
): Spark[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const radius = index % 2 === 0 ? maxRadius : minRadius
    const dx = Math.round(Math.cos(angle) * radius)
    const dy = Math.round(Math.sin(angle) * radius)
    return {
      id: `${dx},${dy}`,
      dx,
      dy,
      delay: `${(baseDelay + (index % 3) * 0.04).toFixed(2)}s`,
    }
  })
}

const HIGH_TRIPLE_SPARKS = buildSparks(8, 84, 118)
const T20_SPARKS = buildSparks(12, 104, 152)
const BULLSEYE_SPARKS = buildSparks(12, 102, 150, 0.26)
const MAX_180_SPARKS = buildSparks(16, 120, 184)

function sparksFor(celebration: Celebration): readonly Spark[] {
  switch (celebration.kind) {
    case 'max180':
      return MAX_180_SPARKS
    case 't20':
      return T20_SPARKS
    case 'bullseye':
      return BULLSEYE_SPARKS
    case 'triple':
      return celebration.high ? HIGH_TRIPLE_SPARKS : []
    default:
      return []
  }
}

function artworkFor(celebration: Celebration, isChristmas: boolean): ReactNode {
  switch (celebration.kind) {
    case 't20':
      return isChristmas ? (
        <ChristmasGiftConfettiArtwork />
      ) : (
        <FireworksArtwork />
      )
    case 'max180':
      return isChristmas ? (
        <ChristmasGiftConfettiArtwork grand />
      ) : (
        <FireworksArtwork grand />
      )
    case 'bull':
      return isChristmas ? (
        <ChristmasTreeLightsArtwork />
      ) : (
        <ChargingBullArtwork />
      )
    case 'bullseye':
      return isChristmas ? (
        <ChristmasOrnamentHitArtwork />
      ) : (
        <BullseyeHitArtwork />
      )
    default:
      return null
  }
}

/**
 * Non-blocking broadcast-style celebration overlay for triples, T20, 180,
 * outer bull and bullseye. Switches to festive seasonal artwork when the
 * Pine & Holly Christmas theme is active.
 */
function HitCelebration({ celebration }: { celebration: Celebration | null }) {
  const { t } = useTranslation()
  const theme = useTheme()

  if (!celebration) return null

  const { kind, dart, points, high, durationMs } = celebration
  const isChristmas = theme === 'christmas'
  const sparks = sparksFor(celebration)
  const artwork = artworkFor(celebration, isChristmas)

  let headline: string
  let subtitle: string
  let spoken: string

  switch (kind) {
    case 'max180':
      headline = '180!'
      subtitle = t('celebration.max180')
      spoken = t('celebration.spokenMax180')
      break
    case 't20':
      headline = 'T20'
      subtitle = t('celebration.t20', { points })
      spoken = subtitle
      break
    case 'bull':
      headline = '25'
      subtitle = t('celebration.bull')
      spoken = t('celebration.spokenBull', { points })
      break
    case 'bullseye':
      headline = '50'
      subtitle = t('celebration.bullseye')
      spoken = t('celebration.spokenBullseye', { points })
      break
    default:
      headline = `T${dart.segment}`
      subtitle = t('celebration.triple', { segment: dart.segment, points })
      spoken = subtitle
      break
  }

  return (
    <div
      className={styles.overlay}
      data-testid="hit-celebration"
      data-kind={kind}
      data-theme={theme}
      data-high={high ? 'true' : undefined}
    >
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
      <div
        key={celebration.id}
        className={styles.stage}
        data-kind={kind}
        style={{ '--duration': `${durationMs}ms` } as CSSProperties}
        aria-hidden="true"
      >
        <span className={styles.ring} />
        {(kind === 't20' ||
          kind === 'max180' ||
          kind === 'bullseye' ||
          high) && (
          <span className={`${styles.ring} ${styles.ringSecondary}`} />
        )}
        {kind === 'max180' && (
          <span className={`${styles.ring} ${styles.ringTertiary}`} />
        )}

        {sparks.map((spark) => (
          <span
            key={spark.id}
            className={styles.spark}
            style={
              {
                '--dx': `${spark.dx}px`,
                '--dy': `${spark.dy}px`,
                '--delay': spark.delay,
              } as CSSProperties
            }
          />
        ))}

        {artwork}

        <div className={styles.banner}>
          <span className={styles.headline}>{headline}</span>
          <span className={styles.sub}>{subtitle}</span>
        </div>
      </div>
    </div>
  )
}

export default HitCelebration
