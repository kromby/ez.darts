import type { CSSProperties } from 'react'
import styles from './HitCelebration.module.css'

type TreeBulb = {
  id: string
  cx: number
  cy: number
  color: string
  delay: string
}

const TREE_BULBS: readonly TreeBulb[] = [
  // Bottom tier
  { id: 'b1', cx: 58, cy: 146, color: '#f87171', delay: '0.2s' },
  { id: 'b2', cx: 88, cy: 152, color: '#fde047', delay: '0.26s' },
  { id: 'b3', cx: 120, cy: 148, color: '#38bdf8', delay: '0.32s' },
  { id: 'b4', cx: 144, cy: 142, color: '#4ade80', delay: '0.38s' },
  // Middle tier
  { id: 'm1', cx: 68, cy: 112, color: '#fde047', delay: '0.44s' },
  { id: 'm2', cx: 98, cy: 118, color: '#f87171', delay: '0.5s' },
  { id: 'm3', cx: 130, cy: 110, color: '#fde047', delay: '0.56s' },
  // Upper tier
  { id: 't1', cx: 80, cy: 80, color: '#38bdf8', delay: '0.62s' },
  { id: 't2', cx: 106, cy: 84, color: '#4ade80', delay: '0.68s' },
  { id: 't3', cx: 122, cy: 76, color: '#f87171', delay: '0.72s' },
  // Crown
  { id: 'c1', cx: 94, cy: 56, color: '#fde047', delay: '0.78s' },
  { id: 'c2', cx: 110, cy: 58, color: '#f87171', delay: '0.82s' },
]

type ConfettiPiece = {
  id: string
  dx: number
  peakY: number
  endY: number
  rot: number
  color: string
  delay: string
  width: number
  height: number
}

const CONFETTI_COLORS = [
  '#f5c542',
  '#ef4444',
  '#4ade80',
  '#fef08a',
  '#38bdf8',
  '#f472b6',
] as const

function buildConfetti(count: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, index) => {
    const spread = (index / (count - 1) - 0.5) * 2 // -1..1
    const dx = Math.round(spread * 168 + (index % 2 === 0 ? -10 : 10))
    const peakY = -Math.round(92 + (index % 4) * 26)
    const endY = Math.round(28 + (index % 3) * 28)
    const rot = Math.round(spread * 290 + (index % 2 === 0 ? 90 : -90))
    return {
      id: `confetti-${dx}-${peakY}-${index}`,
      dx,
      peakY,
      endY,
      rot,
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      delay: `${(0.22 + (index % 5) * 0.05).toFixed(2)}s`,
      width: index % 3 === 0 ? 12 : 9,
      height: index % 2 === 0 ? 7 : 12,
    }
  })
}

const GIFT_CONFETTI = buildConfetti(18)
const GRAND_GIFT_CONFETTI = buildConfetti(26)

/**
 * Christmas Bullseye (50): a flying dart strikes dead-center into a glossy
 * red Christmas ball ornament, making it swing with a golden sparkle burst.
 */
export function ChristmasOrnamentHitArtwork() {
  return (
    <div
      className={styles.ornamentScene}
      data-artwork="christmas-ornament"
      aria-hidden="true"
    >
      <svg className={styles.ornamentSvg} viewBox="0 0 180 200" fill="none">
        <defs>
          <radialGradient id="ezd-ornament-red" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ff7b7b" />
            <stop offset="32%" stopColor="#e11d48" />
            <stop offset="76%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#580c14" />
          </radialGradient>
        </defs>

        {/* Hanging thread */}
        <line
          x1="90"
          y1="0"
          x2="90"
          y2="34"
          stroke="#f5c542"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Gold loop & crown cap */}
        <circle
          cx="90"
          cy="34"
          r="6"
          stroke="#fde047"
          strokeWidth="2.5"
          fill="none"
        />
        <rect
          x="76"
          y="39"
          width="28"
          height="14"
          rx="4"
          fill="#f5c542"
          stroke="#fef08a"
          strokeWidth="1.5"
        />
        <line
          x1="83"
          y1="40"
          x2="83"
          y2="52"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        <line
          x1="90"
          y1="40"
          x2="90"
          y2="52"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        <line
          x1="97"
          y1="40"
          x2="97"
          y2="52"
          stroke="#b45309"
          strokeWidth="1.5"
        />

        {/* Red glass bauble */}
        <circle
          cx="90"
          cy="116"
          r="66"
          fill="url(#ezd-ornament-red)"
          stroke="#fca5a5"
          strokeWidth="2"
          strokeOpacity="0.45"
        />

        {/* Decorative gold winter garland band */}
        <path
          d="M27 112 Q58 130 90 112 T153 112"
          stroke="#fde047"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M29 124 Q60 142 90 124 T151 124"
          stroke="#f5c542"
          strokeWidth="1.8"
          strokeDasharray="4 6"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Specular glass reflection */}
        <path
          d="M52 80 C60 66, 74 60, 86 60"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.48"
        />
        <circle cx="46" cy="94" r="4" fill="#ffffff" opacity="0.45" />

        {/* Golden star flash right where the dart lands */}
        <path
          className={styles.ornamentStarFlash}
          d="M90 92 L95 110 L114 116 L95 122 L90 140 L85 122 L66 116 L85 110 Z"
          fill="#fef08a"
        />
      </svg>

      <span className={styles.ornamentImpactRing} />

      {/* Flying dart embedding right into the center of the ornament (90, 116) */}
      <svg className={styles.ornamentDart} viewBox="0 0 180 200" fill="none">
        <g transform="translate(90 116) rotate(-36)">
          <path d="M0 0 L20 -2.4 L20 2.4 Z" fill="#f8fafc" />
          <rect
            x="20"
            y="-4.8"
            width="28"
            height="9.6"
            rx="3.2"
            fill="#e2e8f0"
            stroke="#475569"
            strokeWidth="1.3"
          />
          <line
            x1="28"
            y1="-4.2"
            x2="28"
            y2="4.2"
            stroke="#475569"
            strokeWidth="1.6"
          />
          <line
            x1="36"
            y1="-4.2"
            x2="36"
            y2="4.2"
            stroke="#475569"
            strokeWidth="1.6"
          />
          <rect
            x="48"
            y="-2.4"
            width="20"
            height="4.8"
            rx="1.6"
            fill="#14532d"
          />
          <path
            d="M62 -2.2 L80 -16 L90 -11 L85 -2.2 Z"
            fill="#22a55c"
            stroke="#fde047"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M62 2.2 L80 16 L90 11 L85 2.2 Z"
            fill="#22a55c"
            stroke="#fde047"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="64"
            y1="0"
            x2="88"
            y2="0"
            stroke="#fef08a"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  )
}

/**
 * Christmas Outer Bull (25): a lush evergreen Christmas tree whose string
 * lights cascade on from bottom to top, finishing with a glowing star topper.
 */
export function ChristmasTreeLightsArtwork() {
  return (
    <div
      className={styles.treeScene}
      data-artwork="christmas-tree"
      aria-hidden="true"
    >
      <svg className={styles.treeSvg} viewBox="0 0 200 205" fill="none">
        {/* Warm glow aura behind the tree once lit */}
        <circle
          className={styles.treeAura}
          cx="100"
          cy="104"
          r="76"
          fill="#f5c542"
        />

        {/* Trunk */}
        <rect
          x="86"
          y="164"
          width="28"
          height="28"
          rx="4"
          fill="#6b3f1f"
          stroke="#92572c"
          strokeWidth="2"
        />

        {/* Three layered pine boughs */}
        <path
          d="M100 84 L32 168 L168 168 Z"
          fill="#114027"
          stroke="#266e46"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M100 56 L44 130 L156 130 Z"
          fill="#155232"
          stroke="#2d8353"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M100 32 L58 92 L142 92 Z"
          fill="#1a663e"
          stroke="#369862"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Draped gold garland strings */}
        <path
          d="M54 140 Q100 162 148 138"
          stroke="#f5c542"
          strokeWidth="2"
          strokeOpacity="0.65"
          fill="none"
        />
        <path
          d="M64 106 Q100 124 136 106"
          stroke="#f5c542"
          strokeWidth="2"
          strokeOpacity="0.65"
          fill="none"
        />
        <path
          d="M76 74 Q100 88 124 74"
          stroke="#f5c542"
          strokeWidth="2"
          strokeOpacity="0.65"
          fill="none"
        />

        {/* Cascading fairy light bulbs */}
        {TREE_BULBS.map((bulb) => (
          <g
            key={bulb.id}
            className={styles.treeBulb}
            style={{ '--bulb-delay': bulb.delay } as CSSProperties}
          >
            <circle
              className={styles.treeBulbHalo}
              cx={bulb.cx}
              cy={bulb.cy}
              r="11"
              fill={bulb.color}
            />
            <circle cx={bulb.cx} cy={bulb.cy} r="4.5" fill={bulb.color} />
            <circle
              cx={bulb.cx - 1.2}
              cy={bulb.cy - 1.2}
              r="1.4"
              fill="#ffffff"
              opacity="0.85"
            />
          </g>
        ))}

        {/* Golden star topper igniting at the finale */}
        <g className={styles.treeStar}>
          <circle
            className={styles.treeStarGlow}
            cx="100"
            cy="26"
            r="22"
            fill="#fde047"
          />
          <path
            d="M100 7 L105.5 19.5 L119 21 L108.8 30 L111.8 43 L100 36.2 L88.2 43 L91.2 30 L81 21 L94.5 19.5 Z"
            fill="#fde047"
            stroke="#fffbeb"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  )
}

/**
 * Christmas Triple 20 (and 180): a wrapped Christmas gift box pops open and
 * festive confetti bursts upward and flows out.
 */
export function ChristmasGiftConfettiArtwork({
  grand = false,
}: {
  grand?: boolean
}) {
  const pieces = grand ? GRAND_GIFT_CONFETTI : GIFT_CONFETTI

  return (
    <div
      className={styles.giftScene}
      data-artwork="christmas-gift"
      aria-hidden="true"
    >
      {/* Warm golden burst glow emerging from the opened box */}
      <span className={styles.giftGlow} />

      {/* Confetti fountain erupting out of the box */}
      <div className={styles.confettiOrigin}>
        {pieces.map((piece) => (
          <span
            key={piece.id}
            className={styles.confettiPiece}
            style={
              {
                '--dx': `${piece.dx}px`,
                '--peak-y': `${piece.peakY}px`,
                '--end-y': `${piece.endY}px`,
                '--rot': `${piece.rot}deg`,
                '--delay': piece.delay,
                width: `${piece.width}px`,
                height: `${piece.height}px`,
                background: piece.color,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Wrapped Christmas package (base + animated pop-off lid) */}
      <svg className={styles.giftSvg} viewBox="0 0 200 185" fill="none">
        {/* Box body */}
        <g className={styles.giftBase}>
          <rect
            x="42"
            y="84"
            width="116"
            height="86"
            rx="10"
            fill="#c81e32"
            stroke="#f87171"
            strokeWidth="2.5"
          />
          {/* Subtle shading inside the box top */}
          <rect
            x="44"
            y="84"
            width="112"
            height="12"
            rx="4"
            fill="#7f1d1d"
            opacity="0.55"
          />
          {/* Vertical golden satin ribbon */}
          <rect x="88" y="84" width="24" height="86" fill="#f5c542" />
          <line
            x1="92"
            y1="85"
            x2="92"
            y2="169"
            stroke="#fef08a"
            strokeWidth="1.6"
            opacity="0.7"
          />
        </g>

        {/* Pop-off lid & ribbon bow */}
        <g className={styles.giftLid}>
          {/* Bow loops */}
          <path
            d="M100 60 C82 32, 54 40, 62 56 C68 66, 86 64, 100 62 Z"
            fill="#f5c542"
            stroke="#fef08a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M100 60 C118 32, 146 40, 138 56 C132 66, 114 64, 100 62 Z"
            fill="#f5c542"
            stroke="#fef08a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle
            cx="100"
            cy="60"
            r="8"
            fill="#fde047"
            stroke="#b45309"
            strokeWidth="1.5"
          />
          {/* Lid body */}
          <rect
            x="32"
            y="60"
            width="136"
            height="28"
            rx="8"
            fill="#dc2626"
            stroke="#fca5a5"
            strokeWidth="2.5"
          />
          <rect x="88" y="60" width="24" height="28" fill="#f5c542" />
        </g>
      </svg>
    </div>
  )
}
