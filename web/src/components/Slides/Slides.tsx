import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './Slides.module.css'

export type Slide = {
  key: string
  content: ReactNode
  /** What skipping from here is called. */
  skipLabel: string
  /** The slide skipping goes to; left out, it closes them all. */
  skipTo?: string
}

type Props = {
  /** What the slides are, for screen readers. */
  label: string
  slides: readonly [Slide, ...Slide[]]
  /** Goes back to the slide before; not on the first one. */
  backLabel: string
  nextLabel: string
  /** On the last slide, in place of `nextLabel`. */
  doneLabel: string
  onDone(): void
}

/**
 * Something to read over the whole screen, one slide at a time: the story
 * before a game, or its rules. A tap anywhere goes on, and the reader can
 * always go back or skip. What is behind it can't be used until it is closed.
 */
function Slides({
  label,
  slides,
  backLabel,
  nextLabel,
  doneLabel,
  onDone,
}: Props) {
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const slide = slides[index]
  const last = index === slides.length - 1

  useEffect(() => {
    const element = dialog.current
    if (!element?.open) element?.showModal()
    next.current?.focus()
    return () => element?.close()
  }, [])

  const goOn = () => (last ? onDone() : setIndex(index + 1))
  const goBack = () => setIndex(Math.max(0, index - 1))
  function skip() {
    const target = slides.findIndex(({ key }) => key === slide.skipTo)
    if (target > index) setIndex(target)
    else onDone()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.slides}
      aria-label={label}
      onClick={goOn}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' && !last) goOn()
        if (event.key === 'ArrowLeft') goBack()
      }}
      onCancel={(event) => {
        event.preventDefault()
        skip()
      }}
    >
      <div className={styles.top}>
        {!last && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              skip()
            }}
          >
            {slide.skipLabel}
          </button>
        )}
      </div>
      <div key={slide.key} className={styles.content} aria-live="polite">
        {slide.content}
      </div>
      <div className={styles.actions}>
        {index > 0 && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              goBack()
            }}
          >
            {backLabel}
          </button>
        )}
        <button
          ref={next}
          type="button"
          data-kind="primary"
          onClick={(event) => {
            event.stopPropagation()
            goOn()
          }}
        >
          {last ? doneLabel : nextLabel}
        </button>
      </div>
    </dialog>
  )
}

export default Slides
