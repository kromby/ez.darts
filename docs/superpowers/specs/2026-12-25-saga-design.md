# Saga: a co-operative folklore adventure (v1)

Status: approved 2026-12-25. Items marked **(call)** are the author's proposals, not
something the owner asked for.

## Intent

A Dungeons & Dragons-style adventure played with darts, set in Icelandic folklore and the sagas.
It is for the owner's family of four: the kids know The Hobbit and love books where the reader
decides what happens next. It should feel like one of those books, with the fights settled by darts.

**Goals**
- The party wins or falls together. One hero can fall while the rest carry on.
- The family makes real choices along the way, already in v1.
- Weaker throwers matter as much as strong ones.
- Existing games behave exactly as before.

**Non-goals (v1):** a branching story with different endings (v2), items, levels, characters kept
between games, sound, difficulty settings, new illustrations beyond simple inline SVG.

**Anti-goals:** a child sitting out for most of the evening by default; long text to read between
darts; one player "beating" the others in the stats.

## Approaches considered

- **A. Choose with a dart (picked by the owner).** A game module like the others. The left or right
  half of the board decides the path. Saving, resuming and undo work unchanged. A stray dart can
  send the party the wrong way.
- **B. Tap the choice.** Always exact, but saved games would hold more than darts, which changes the
  runner, undo and API every game relies on.
- **C. A separate adventure mode.** Most freedom, but rebuilds saving, resuming and undo.

## The journey

Setup has two options, plus a role per player.

| Option | Values | Default |
|---|---|---|
| Length | 5, 15 or 30 minutes | 15 **(call)** |
| When a hero falls | rises as a draugur / out until revived / out for good | draugur **(call)** |

Times are estimates for four players. Length sets the number of foes before the dragon: 1, 2 or 5.

The foe pool is Þorgeirsboli, the Lagarfljót worm, a night troll, Glámur and a viking crew. In the
Christmas season Grýla replaces the viking crew. The season is the existing `isChristmasSeason`
(1 December to 7 January) on the day the game starts, whatever theme is showing.

`prepare` shuffles the whole five-foe pool into a queue, whatever the length, so even the 5-minute
game has a fork (5 minutes: one fork, 15: two, 30: four, then a single road to the last foe). In season, Grýla is always in the first two, so she is
offered at the first fork **(call)**.

**Forks.** Before each foe, the first two in the queue are offered as a left and a right path. The
one not chosen goes to the back of the queue. With one foe left there is no fork, and no fork before
the dragon.
- The next hero up throws one extra dart for the path, then takes a normal turn.
- Left: 5, 12, 9, 14, 11, 8, 16, 7, 19. Right: 1, 18, 4, 13, 6, 10, 15, 2, 17. Any multiplier.
- 20, 3, bull or a miss: the same hero throws again.
- Path text hints at the foe without naming it ("down to the dark lake").

**Between fights** every standing hero regains 3 health, up to the maximum **(call)**.

## A turn

Heroes throw in player order. A turn is three darts: two attack, then one defends. If the foe dies,
the turn ends at once and the next hero starts the next step. All numbers below are starting values
**(call)** and live in one tuning file.

**Attack**
- 16-20 and bull: a heavy wound, 3 damage. 1-15: a scratch, 1 damage. Miss: nothing.
- Damage is multiplied by 2 for a double or bullseye and by 3 for a triple.

**Defend.** The foe strikes the thrower with its strength.
- 16-20 or bull: blocked. 1-15: half, rounded up. Miss: full.

Heroes start with 12 health. Foe health is per hero in the game at the start, fallen or not later.

**Roles** (any number of players may share one; default berserker)

| Role | Power |
|---|---|
| Berserker | Attack darts of 11 and up are heavy wounds |
| Healer | An attack dart of 1-10 heals the most wounded standing hero (self included) by 2 × multiplier instead of scratching; if nobody is wounded, it scratches |
| Shield-bearer | A full block also halves the next blow against another hero |
| Wizard | A double, triple or bull adds 3 damage after multiplying |

## Foes

| Foe | Health per hero | Strength | Special |
|---|---|---|---|
| Þorgeirsboli | 6 | 5 | None: he just hits hardest |
| Lagarfljót worm | 6 | 2 | +1 strength each time the turn order wraps, up to 6 |
| Night troll | 8 | 3 | Any bull on an attack dart is sunrise: it turns to stone at once |
| Glámur | 6 | 3 | His stare: only 18-20 and bull block fully |
| Viking crew | 2 + 2 + 2 | 3, 3, 4 | Fought one after another: a leader, a shieldman immune to scratches, an axeman. Damage does not carry over |
| Grýla | 6 | 3 | A missed defence puts the hero in her sack instead of hurting them. They skip turns until a friend lands a heavy wound, which frees everyone in it. She never takes the last free hero. A draugur's 16+ or bull opens the sack too. If the last free hero falls, the sack tears and everyone in it tumbles out to fight on **(call)** |
| Dragon (boss) | 9, or 5 in the 5-minute game | 4 | Every second time round the turn order he breathes fire: 16+ and bull only halve, anything else takes full |

The dragon is the *landvættur* of the east from Heimskringla. He is a guardian, not a villain: the
fight is a test, and when beaten he yields and lets the party pass. That is the winning ending.

## Falling and coming back

A hero at 0 health falls. The party loses as soon as no hero is
standing. Draugar do not count as standing; heroes in Grýla's sack do.

- **Draugur:** keeps throwing. All three darts attack, for 2 (16+ and bull) or 1, multiplied as usual.
  No role power, no defence, and foes ignore them.
- **Out until revived / out for good:** skips turns.
- **Reviving** (first two settings): when a standing hero hits a double or a bull with an attack
  dart, the hero who fell first returns with 6 health. That dart does no damage. The night troll's
  bull takes priority over reviving.

## What they see

The existing Big Keys layout and pad. Saga's scoreboard keeps a fixed height on a phone, so story,
fork and fight never move the pad.

```
Saga · Foe 2 of 3 · Þorgeirsboli
┌──────────────────────────────┐
│ Þorgeirsboli      ████████░░ │  foe, health bar, what is special
│ Hits hard: defend well       │
├──────────────────────────────┤
│ Throwing: Anna · Healer      │
│ ATTACK                 ♥ 9   │  phase is the largest word
│ [18: 3 wounds] [Dart 2] [🛡] │
└──────────────────────────────┘
 Anna ♥9  Jon ♥12  Eva draugur
```

- **Story:** two or three short sentences when a path is offered, a foe appears, a foe falls and the
  game ends. It takes the place of the thrower's card until the next dart. No extra tap.
- **Fork:** both paths side by side, left on the left, with a small board showing the halves.
- After a turn, one line says what happened ("Þorgeirsboli hits Jon for 3").
- **Results:** the ending in place of "X won!", then the party without places, each with darts
  thrown, damage dealt and, for healers, health restored.

All text is in Icelandic and English in the locale files. Icelandic is the source language and
needs the owner's read-through before release.

## Fitting into the app

- A new `web/src/games/saga/` module with id `saga`, registered in `games/index.ts`. Names:
  "Þjóðsaga" / "Saga" **(call)**.
- Chance is settled only in `prepare` and stored in the options. `init` and `applyDart` stay pure.
- Roles use the config's existing `playerOptions`, which are saved with each slot.
- `aim` is provided, so computer players can join as companions: heavy numbers to attack and defend,
  a clear number in the left half at a fork.
- Foes are data (health, strength, text, path) with a small rule per special. Offering paths is
  separate from the fight rules, so v2 can choose paths from a story map. Do not build that map now.

**Shared changes, all optional and unused by other games**
1. `party: true` in a game's config. The app then gives every slot the same `teamId`, and
   team selection stays off. With one team everyone shares first place, so the existing stats count
   a game played but no match, win or head-to-head. The module must ignore `teamId` for turn order.
2. An optional `Ending` component on `GameModule`. When present, `Results` shows it in place of the
   winner line and leaves out place numbers.
3. An optional longer pause before a computer's dart, set by the module, so story text stays up long
   enough to read when a computer companion throws next. Other games keep today's 900 ms.

No API or storage changes. The recent-games list in stats must not show a saga as a win.

## Testing

- Rules tests for every role, foe special, fork result, falling setting and ending.
- Replay and undo across a fork, a fall, a revival and a foe's death; resume from a saved record.
- Grýla appears only in season, at the first fork.
- Stats: a finished saga adds games and darts, no matches or wins, and no head-to-head.
- All existing tests pass unchanged.
- **Balance:** simulate many games with the existing computer thrower and four mixed roles. Tune
  until a medium party wins roughly 60-80% and an easy one roughly 30-50% at every length **(call)**. This applies to the default falling
  setting; the harsher ones may be harder.
- **Length:** at about 40 seconds a turn, a medium party of four should average roughly 8, 22 and 45
  turns. If win rate and length conflict, adjust foe health per length and keep the foe counts.

## Left to the builder

Component structure, exact wording, artwork, the colours of health bars, and final balance numbers.

## What tuning changed

The starting numbers above were far too easy: simulated parties never lost a hero. The numbers now in
`tuning.ts` replace them:
- Foes strike much harder (the bull 9, the worm 6 growing to 10, the dragon 8, the others 7-8).
- Heroes have 10 health, or 12 in the 30-minute game. Foe health is scaled per length.
- The balance target is the easy computer, not the medium one. The medium computer defends too well to
  lose at any sensible setting, and the easy one throws more like a family does. Easy parties win about
  85% of the two longer journeys and nearly every 5-minute one.
