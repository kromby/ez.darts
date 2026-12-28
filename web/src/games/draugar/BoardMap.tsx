import type { Quarter } from './ghosts'
import type { Zone } from './rules'
import styles from './Draugar.module.css'

/** Where a part of the board starts and ends, in degrees from the top. */
const arcs: Record<Quarter | Exclude<Zone, Quarter>, [number, number]> = {
  top: [-45, 45],
  right: [45, 135],
  bottom: [135, 225],
  left: [225, 315],
  lowerRight: [63, 171],
  lowerLeft: [189, 297],
}
/** At a crossroads the same names stand for larger parts. */
const forkArcs: Partial<Record<Zone, [number, number]>> = {
  top: [-63, 63],
  left: [189, 351],
  right: [9, 171],
}

function wedge([from, to]: [number, number]): string {
  const point = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180
    return `${12 + 10 * Math.sin(angle)} ${12 - 10 * Math.cos(angle)}`
  }
  const large = to - from > 180 ? 1 : 0
  return `M12 12L${point(from)}A10 10 0 ${large} 1 ${point(to)}z`
}

export type Part = {
  name: Quarter | Zone
  state: 'open' | 'used' | 'hidden'
}

/** A small dartboard with the parts to aim at filled in. */
function BoardMap({ parts, fork }: { parts: Part[]; fork?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.map}>
      <circle cx="12" cy="12" r="10" />
      {parts.map(({ name, state }) => (
        <path
          key={name}
          data-state={state}
          d={wedge((fork && forkArcs[name as Zone]) || arcs[name])}
        />
      ))}
      <circle cx="12" cy="12" r="1.6" data-bull />
    </svg>
  )
}

export default BoardMap
