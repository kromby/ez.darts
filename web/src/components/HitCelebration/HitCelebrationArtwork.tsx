import type { CSSProperties } from 'react'
import styles from './HitCelebration.module.css'

type FireworkBurst = {
  id: string
  left: string
  top: string
  color: string
  accent: string
  delay: string
  scale: number
}

type FireworkRay = {
  id: string
  dx: number
  dy: number
  angle: number
}

function buildFireworkRays(count: number, radius: number): FireworkRay[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const distance = index % 2 === 0 ? radius : Math.round(radius * 0.72)
    return {
      id: `ray-${Math.round((angle * 180) / Math.PI)}-${distance}`,
      dx: Math.round(Math.cos(angle) * distance),
      dy: Math.round(Math.sin(angle) * distance),
      angle: Math.round((angle * 180) / Math.PI),
    }
  })
}

const FIREWORK_RAYS = buildFireworkRays(12, 76)

const T20_BURSTS: readonly FireworkBurst[] = [
  {
    id: 'fw-left',
    left: '22%',
    top: '38%',
    color: '#fb923c',
    accent: '#fef08a',
    delay: '0.06s',
    scale: 1,
  },
  {
    id: 'fw-center',
    left: '50%',
    top: '22%',
    color: '#fde047',
    accent: '#ffffff',
    delay: '0.2s',
    scale: 1.2,
  },
  {
    id: 'fw-right',
    left: '78%',
    top: '40%',
    color: '#38bdf8',
    accent: '#fde047',
    delay: '0.34s',
    scale: 1.04,
  },
]

const MAX180_EXTRA_BURSTS: readonly FireworkBurst[] = [
  {
    id: 'fw-low-left',
    left: '16%',
    top: '64%',
    color: '#f87171',
    accent: '#fef08a',
    delay: '0.46s',
    scale: 0.96,
  },
  {
    id: 'fw-low-right',
    left: '84%',
    top: '62%',
    color: '#4ade80',
    accent: '#fef08a',
    delay: '0.56s',
    scale: 1.08,
  },
]

/**
 * Staggered fireworks bursts for Triple 20 (and a fuller 5-burst salvo for 180)
 * in the default theme.
 */
export function FireworksArtwork({ grand = false }: { grand?: boolean }) {
  const bursts = grand ? [...T20_BURSTS, ...MAX180_EXTRA_BURSTS] : T20_BURSTS

  return (
    <div
      className={styles.fireworksScene}
      data-artwork="fireworks"
      aria-hidden="true"
    >
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className={styles.fireworkBurst}
          style={
            {
              left: burst.left,
              top: burst.top,
              '--fw-color': burst.color,
              '--fw-accent': burst.accent,
              '--fw-delay': burst.delay,
              '--fw-scale': burst.scale,
            } as CSSProperties
          }
        >
          <span className={styles.fireworkTrail} />
          <span className={styles.fireworkFlash} />
          <span className={styles.fireworkRing} />
          {FIREWORK_RAYS.map((ray) => (
            <span
              key={ray.id}
              className={styles.fireworkRay}
              style={
                {
                  '--dx': `${ray.dx}px`,
                  '--dy': `${ray.dy}px`,
                  '--rot': `${ray.angle}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * Stylized charging bull that rushes forward toward the viewer when a player
 * hits the outer bull (25) in the default theme.
 */
export function ChargingBullArtwork() {
  return (
    <div
      className={styles.bullScene}
      data-artwork="charging-bull"
      aria-hidden="true"
    >
      <svg className={styles.bullStreaks} viewBox="0 0 220 140" fill="none">
        <line
          x1="110"
          y1="70"
          x2="16"
          y2="24"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="110"
          y1="70"
          x2="204"
          y2="24"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="110"
          y1="70"
          x2="8"
          y2="76"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="110"
          y1="70"
          x2="212"
          y2="76"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="110"
          y1="70"
          x2="34"
          y2="124"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="110"
          y1="70"
          x2="186"
          y2="124"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <span className={`${styles.dust} ${styles.dustLeft}`} />
      <span className={`${styles.dust} ${styles.dustRight}`} />

      <svg className={styles.bullFigure} viewBox="0 0 180 130" fill="none">
        <path
          d="M54 44 C26 38, 12 20, 22 7 C29 19, 43 26, 61 28 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M126 44 C154 38, 168 20, 158 7 C151 19, 137 26, 119 28 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M36 96 C38 64, 58 46, 90 46 C122 46, 142 64, 144 96 L128 106 L52 106 Z"
          fill="#132a1f"
          stroke="#22a55c"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M52 46 L34 54 L48 64 Z"
          fill="#1b3a2b"
          stroke="#22a55c"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M128 46 L146 54 L132 64 Z"
          fill="#1b3a2b"
          stroke="#22a55c"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M58 34 C68 24, 112 24, 122 34 L130 66 L114 98 C104 110, 76 110, 66 98 L50 66 Z"
          fill="#183225"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M72 34 L90 46 L108 34"
          stroke="#6ee7b7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />
        <path d="M64 56 L78 61 L67 65 Z" fill="#fcd34d" />
        <path d="M116 56 L102 61 L113 65 Z" fill="#fcd34d" />
        <rect
          x="67"
          y="78"
          width="46"
          height="26"
          rx="12"
          fill="#10241b"
          stroke="#34d399"
          strokeWidth="2"
        />
        <ellipse cx="79" cy="91" rx="4.5" ry="3.5" fill="#6ee7b7" />
        <ellipse cx="101" cy="91" rx="4.5" ry="3.5" fill="#6ee7b7" />
        <path
          d="M80 100 C80 112, 100 112, 100 100"
          stroke="#fcd34d"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          className={styles.steam}
          cx="58"
          cy="94"
          r="5"
          fill="#a7f3d0"
          opacity="0.75"
        />
        <circle
          className={styles.steam}
          cx="122"
          cy="94"
          r="5"
          fill="#a7f3d0"
          opacity="0.75"
        />
      </svg>
    </div>
  )
}

/**
 * Dartboard bullseye target with a dart streaking in from upper-right and
 * embedding dead-center with an impact pulse in the default theme.
 */
export function BullseyeHitArtwork() {
  return (
    <div
      className={styles.bullseyeScene}
      data-artwork="bullseye-dart"
      aria-hidden="true"
    >
      <svg className={styles.targetSvg} viewBox="0 0 140 140" fill="none">
        <circle
          cx="70"
          cy="70"
          r="60"
          fill="#121821"
          stroke="#27303c"
          strokeWidth="3"
        />
        <line
          x1="70"
          y1="10"
          x2="70"
          y2="130"
          stroke="#334155"
          strokeWidth="1.2"
          opacity="0.65"
        />
        <line
          x1="10"
          y1="70"
          x2="130"
          y2="70"
          stroke="#334155"
          strokeWidth="1.2"
          opacity="0.65"
        />
        <line
          x1="28"
          y1="28"
          x2="112"
          y2="112"
          stroke="#334155"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <line
          x1="112"
          y1="28"
          x2="28"
          y2="112"
          stroke="#334155"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <circle
          cx="70"
          cy="70"
          r="38"
          fill="#22a55c"
          stroke="#e2e8f0"
          strokeWidth="2.5"
        />
        <circle
          cx="70"
          cy="70"
          r="19"
          fill="#e5484d"
          stroke="#fef08a"
          strokeWidth="2.5"
        />
        <circle cx="70" cy="70" r="6" fill="#fca5a5" opacity="0.55" />
      </svg>

      <span className={styles.impactRing} />

      <svg className={styles.flyingDart} viewBox="0 0 140 140" fill="none">
        <g transform="translate(70 70) rotate(-38)">
          <path d="M0 0 L18 -2.2 L18 2.2 Z" fill="#e2e8f0" />
          <rect
            x="18"
            y="-4.5"
            width="24"
            height="9"
            rx="3"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <line
            x1="24"
            y1="-4"
            x2="24"
            y2="4"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <line
            x1="30"
            y1="-4"
            x2="30"
            y2="4"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <line
            x1="36"
            y1="-4"
            x2="36"
            y2="4"
            stroke="#475569"
            strokeWidth="1.5"
          />
          <rect
            x="42"
            y="-2.2"
            width="18"
            height="4.4"
            rx="1.5"
            fill="#1e293b"
          />
          <path
            d="M54 -2 L70 -14 L78 -10 L74 -2 Z"
            fill="#e5484d"
            stroke="#fcd34d"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M54 2 L70 14 L78 10 L74 2 Z"
            fill="#e5484d"
            stroke="#fcd34d"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line
            x1="56"
            y1="0"
            x2="78"
            y2="0"
            stroke="#fef08a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  )
}
