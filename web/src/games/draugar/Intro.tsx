import { useTranslation } from 'react-i18next'
import Slides, { type Slide } from '../../components/Slides/Slides'
import { isComputer } from '../../engine/computer'
import type { PlayerId } from '../../engine/game'
import { craftOf } from './heroes'
import type { DraugarState } from './rules'
import styles from './Draugar.module.css'

type Props = {
  state: DraugarState
  heroName(id: PlayerId): string
  onDone(): void
}

/** A hero to introduce out loud; a computer has its line ready. */
function HeroCard({
  state,
  id,
  name,
}: {
  state: DraugarState
  id: PlayerId
  name: string
}) {
  const { t, i18n } = useTranslation('draugar')
  const { type } = state.heroes[id]
  const craft = craftOf(type)
  const hero = t(`heroes.${type}`).toLocaleLowerCase(i18n.language)
  return (
    <div className={styles.heroCard}>
      <h2>{t('intro.introduce', { name, hero })}</h2>
      <p>
        <b aria-label={t('intro.strengthLabel')}>+</b>
        {t(`crafts.${craft}.strength`)}
      </p>
      <p>
        <b aria-label={t('intro.weaknessLabel')}>−</b>
        {t(`crafts.${craft}.weakness`)}
      </p>
      <p className={styles.question}>
        {t(`crafts.${craft}.${isComputer(id) ? 'computer' : 'question'}`)}
      </p>
    </div>
  )
}

/** The story before the first dart, with a card for each hero. */
function Intro({ state, heroName, onDone }: Props) {
  const { t } = useTranslation('draugar')

  const story = (key: string, title: string, ...text: string[]): Slide => ({
    key,
    skipLabel: t('intro.skip'),
    content: (
      <>
        <h2>{title}</h2>
        {text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </>
    ),
  })
  const heroes = state.players.map((id): Slide => ({
    key: `hero-${id}`,
    skipLabel: t('intro.skipHeroes'),
    skipTo: 'knock',
    content: <HeroCard state={state} id={id} name={heroName(id)} />,
  }))
  const slides: [Slide, ...Slide[]] =
    state.options.length === 'short'
      ? [
          story('short', t('intro.short.title'), t('intro.short.text')),
          ...heroes,
        ]
      : [
          story(
            'land',
            t('intro.land.title'),
            t('intro.land.first'),
            t('intro.land.second'),
          ),
          story(
            'strangers',
            t('intro.strangers.title'),
            t('intro.strangers.text'),
          ),
          ...heroes,
          story(
            'knock',
            t('intro.knock.title'),
            t('intro.knock.first'),
            t('intro.knock.second'),
          ),
          story(
            'message',
            t('intro.message.title'),
            t('intro.message.first'),
            t('intro.message.second'),
            t('intro.message.third'),
            t('intro.message.fourth'),
          ),
          story('depart', t('intro.depart.title'), t('intro.depart.text')),
        ]

  return (
    <Slides
      label={t('intro.label')}
      slides={slides}
      backLabel={t('back')}
      nextLabel={t('next')}
      doneLabel={t('intro.start')}
      onDone={onDone}
    />
  )
}

export default Intro
