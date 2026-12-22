import { useTheme } from '../../theme/useTheme'
import styles from './ChristmasDecor.module.css'

const LIGHT_SEGMENTS = 16

type Bulb = {
  cx: number
  cy: number
  color: string
  delay: string
  duration: string
}

const BULBS: readonly Bulb[] = [
  { cx: 22, cy: 10.5, color: '#fbbf24', delay: '0s', duration: '2.6s' },
  { cx: 64, cy: 11.2, color: '#ef4444', delay: '0.7s', duration: '3.1s' },
  { cx: 110, cy: 10.2, color: '#4ade80', delay: '1.3s', duration: '2.8s' },
  { cx: 154, cy: 11.4, color: '#fbbf24', delay: '0.4s', duration: '3.3s' },
]

type Flake = {
  left: string
  size: number
  opacity: number
  duration: string
  delay: string
}

const FLAKES: readonly Flake[] = [
  { left: '6%', size: 3, opacity: 0.2, duration: '15s', delay: '-2s' },
  { left: '15%', size: 2, opacity: 0.16, duration: '19s', delay: '-8s' },
  { left: '24%', size: 3, opacity: 0.18, duration: '16s', delay: '-5s' },
  { left: '34%', size: 2, opacity: 0.15, duration: '21s', delay: '-12s' },
  { left: '43%', size: 3.5, opacity: 0.18, duration: '14s', delay: '-4s' },
  { left: '53%', size: 2, opacity: 0.16, duration: '18s', delay: '-9s' },
  { left: '63%', size: 3, opacity: 0.2, duration: '17s', delay: '-1s' },
  { left: '72%', size: 2, opacity: 0.15, duration: '20s', delay: '-14s' },
  { left: '82%', size: 3, opacity: 0.18, duration: '15s', delay: '-6s' },
  { left: '91%', size: 2.5, opacity: 0.17, duration: '18s', delay: '-11s' },
]

/**
 * Ambient Pine & Holly Christmas decorations: a string of twinkling fairy
 * lights along the top edge and gentle snowfall behind the cards. Purely
 * decorative (aria-hidden, pointer-events: none) and static under
 * prefers-reduced-motion.
 */
function ChristmasDecor() {
  const theme = useTheme()
  if (theme !== 'christmas') return null

  return (
    <>
      <div className={styles.snow} aria-hidden="true">
        {FLAKES.map((flake) => (
          <span
            key={flake.left}
            className={styles.flake}
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          />
        ))}
      </div>
      <div
        className={styles.lights}
        aria-hidden="true"
        data-testid="christmas-lights"
      >
        {Array.from({ length: LIGHT_SEGMENTS }, (_, segment) => (
          <svg
            key={segment}
            className={styles.segment}
            viewBox="0 0 180 22"
            fill="none"
          >
            <path
              d="M0 3 Q45 13 90 4 T180 3"
              stroke="#3b5e4c"
              strokeWidth="1.4"
            />
            {BULBS.map((bulb) => (
              <g
                key={`${segment}-${bulb.cx}`}
                className={styles.bulb}
                style={{
                  animationDuration: bulb.duration,
                  animationDelay: bulb.delay,
                }}
              >
                <rect
                  x={bulb.cx - 1.5}
                  y={bulb.cy - 4.4}
                  width="3"
                  height="2.6"
                  rx="0.8"
                  fill="#294737"
                />
                <circle
                  cx={bulb.cx}
                  cy={bulb.cy}
                  r="6"
                  fill={bulb.color}
                  opacity="0.22"
                />
                <circle cx={bulb.cx} cy={bulb.cy} r="2.8" fill={bulb.color} />
              </g>
            ))}
          </svg>
        ))}
      </div>
    </>
  )
}

export default ChristmasDecor
