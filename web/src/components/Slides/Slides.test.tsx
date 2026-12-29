import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Slides, { type Slide } from './Slides'

const slides: [Slide, ...Slide[]] = [
  { key: 'one', content: 'First', skipLabel: 'Skip ahead', skipTo: 'three' },
  { key: 'two', content: 'Second', skipLabel: 'Skip ahead', skipTo: 'three' },
  { key: 'three', content: 'Third', skipLabel: 'Skip all' },
  { key: 'four', content: 'Fourth', skipLabel: 'Skip all' },
]

function show() {
  const onDone = vi.fn<() => void>()
  render(
    <Slides
      label="Story"
      slides={slides}
      backLabel="Back"
      nextLabel="Next"
      doneLabel="Start"
      onDone={onDone}
    />,
  )
  return { user: userEvent.setup(), onDone }
}
const button = (name: string) => screen.getByRole('button', { name })

describe('Slides', () => {
  it('goes through them with the button or a tap anywhere', async () => {
    const { user, onDone } = show()
    const dialog = screen.getByRole('dialog', { name: 'Story' })
    expect(dialog).toHaveTextContent('First')
    expect(button('Next')).toHaveFocus()
    await user.click(button('Next'))
    expect(dialog).toHaveTextContent('Second')
    await user.click(screen.getByText('Second'))
    expect(dialog).toHaveTextContent('Third')
    await user.click(button('Next'))
    // Nothing left to skip on the last one.
    expect(screen.queryByText('Skip all')).not.toBeInTheDocument()
    expect(onDone).not.toHaveBeenCalled()
    await user.click(button('Start'))
    expect(onDone).toHaveBeenCalledOnce()
  })

  it('goes back, but not from the first one', async () => {
    const { user } = show()
    const dialog = screen.getByRole('dialog')
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    expect(dialog).toHaveTextContent('First')
    await user.click(button('Next'))
    await user.click(button('Back'))
    expect(dialog).toHaveTextContent('First')
    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(dialog).toHaveTextContent('Second')
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    expect(dialog).toHaveTextContent('First')
  })

  it('skips to a slide, or closes them all', async () => {
    const { user, onDone } = show()
    await user.click(button('Skip ahead'))
    expect(screen.getByRole('dialog')).toHaveTextContent('Third')
    await user.click(button('Skip all'))
    expect(onDone).toHaveBeenCalledOnce()
  })

  it('skips with Escape too', () => {
    const { onDone } = show()
    const dialog = screen.getByRole('dialog')
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(dialog).toHaveTextContent('Third')
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(onDone).toHaveBeenCalledOnce()
  })
})
