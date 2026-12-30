# ez.darts

A darts scoring app. React + TypeScript frontend, .NET Azure Functions API, hosted on Azure Static Web Apps.

## Layout

| Path                     | What                                                                  |
| ------------------------ | --------------------------------------------------------------------- |
| `web/`                   | Frontend: React + TypeScript (Vite), oxlint, Prettier, Vitest         |
| `api/EzDarts.Api/`       | API: .NET 10 isolated-worker Azure Functions (the Static Web App API) |
| `api/EzDarts.Api.Tests/` | API unit tests (xUnit)                                                |
| `api/EzDarts.slnx`       | .NET solution                                                         |
| `swa-cli.config.json`    | SWA CLI config for running frontend + API together                    |
| `infra/`                 | Bicep for the Azure resources                                         |
| `docs/design/`           | v1 design mockups and visual tokens (Big Keys game pad, stats)        |
| `.github/workflows/`     | CI/CD: test on PR, deploy on merge to main, PR preview environments   |

## Prerequisites

- Node.js 22+
- .NET SDK 10
- [Azure Functions Core Tools](https://learn.microsoft.com/azure/azure-functions/functions-run-local) v4 (`func`)
- [Static Web Apps CLI](https://azure.github.io/static-web-apps-cli/) 2.1.0 or newer (`npm i -g @azure/static-web-apps-cli@latest`); older versions reject `dotnet-isolated:10.0` in `staticwebapp.config.json`
- [Azurite](https://learn.microsoft.com/azure/storage/common/storage-use-azurite) (`npm i -g azurite`), the local storage emulator

## First-time setup

```bash
cd web && npm install
```

```bash
cp api/EzDarts.Api/local.settings.example.json api/EzDarts.Api/local.settings.json
```

## Run locally

### Everything through the SWA CLI (recommended)

Start Azurite in one terminal:

```bash
azurite --location .azurite --silent
```

Then from the repo root:

```bash
swa start
```

Open http://localhost:4280. The SWA CLI starts the Vite dev server and `func start`, and serves both on one origin with `/api/*` routed to the Functions host, the same as in Azure.

### Frontend and API separately

```bash
cd web && npm run dev
```

```bash
cd api/EzDarts.Api && func start
```

Open http://localhost:5173. Vite proxies `/api` to the Functions host on port 7071. The page shows `API: ok` when the API is reachable (`GET /api/health`).

## Tests, lint and format

Frontend (from `web/`):

```bash
npm run test:run
```

```bash
npm run lint
```

```bash
npm run format:check
```

`npm test` runs Vitest in watch mode; `npm run format` rewrites files with Prettier.

API (from `api/`):

```bash
dotnet test
```

## Conventions

- `.editorconfig` sets formatting for all files: 2-space indent, 4 for C#, LF line endings, UTF-8 without BOM.
- Frontend style is enforced by Prettier (`web/.prettierrc.json`) and oxlint (`web/.oxlintrc.json`).
- API functions use the ASP.NET Core integration (`HttpRequest` / `IActionResult`) and live under the `/api` route prefix.

## Hosting and deployment

Production runs on Azure, all in resource group `ez-rg-darts` (West Europe):

| Resource         | What                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `ez-stapp-darts` | Static Web App (Free plan): the frontend plus the API as managed .NET 10 Functions        |
| `ezstdarts`      | Storage account; the API uses Table Storage through the `StorageConnectionString` setting |

The [CI/CD workflow](.github/workflows/ci-cd.yml) runs on every PR and on every push to `main`:

- **Every PR:** lint, format check, tests and build for both projects, then a deploy to a preview environment. The deploy action comments the preview URL on the PR, and the preview is removed when the PR closes. PRs from forks are tested but not deployed.
- **Merge to `main`:** the same checks, then a deploy to production.

Preview environments include the API and share production's app settings, so they read and write the same storage account.

To check that the deployed API can reach Table Storage, call `GET /api/health/storage`. It writes one fixed row to the `HealthCheck` table and reads it back.

### Household API

Signed-in households keep their players, games and stats in Table Storage, in the `Players`, `Games` and `PlayerStats` tables. Each table uses the household id as its PartitionKey. The server stores what the app sends and never runs game rules.

| Endpoint                 | What                                                                   |
| ------------------------ | ---------------------------------------------------------------------- |
| `GET /api/players`       | The household's players, removed ones included                         |
| `PUT /api/players/{id}`  | Create or update a player (`201` new, `200` updated, `409` name taken) |
| `GET /api/games`         | Every game, newest first                                               |
| `GET /api/games/{id}`    | One game                                                               |
| `PUT /api/games/{id}`    | Save a game, as often as after every dart; the same save twice is safe |
| `DELETE /api/games/{id}` | Remove a game (one quit before the end)                                |
| `GET /api/stats`         | Stats rows per player, game and ISO week, for the app to add up        |

Every one of them needs a signed-in household and answers `401` without one.

### Stats

When a game finishes, the app works out a summary for each player and saves it with the game: darts thrown, how many were singles, doubles, triples and misses, the player's place, and, for x01 and Cricket, the points scored. Stats are those summaries added up per player, game and ISO week (UTC). For a household the API keeps the sums in `PlayerStats` as games are saved. For a guest, the app adds up the games on the device the same way. Periods, the game filter, head-to-head (from the games' standings) and the x01 3-dart average are worked out in the app from those rows, so a guest and a household get the same numbers for the same games. `web/src/stats/fixtures/` holds games and their expected rows, and both test suites check against it.

The stats screen has a player view and a household view (the house chip after the players), which compares everyone: win ratio, a head-to-head grid (how often the row player finished ahead of the column player in their shared games, as a list above six players), x01 averages and the dart mix. It only ever shows the signed-in household's own players and games, since the API reads every table by the household's PartitionKey; a guest sees the games on their device.

Computer players get no stats rows of their own. A computer is a game slot named by its id (`computer-hard-2` is the second hard computer), not a saved player, so the app and the API both leave such ids out of the stats rows. A game against a computer still counts as a game, a match and possibly a win for the people in it. Head-to-head does include computers, one per level (`computer-hard`), so "Anna against the hard computer" adds up over games. With two of a level in one game it counts once, by the better placed one on the other side.

### Computer players

Player selection always offers a computer at three levels: easy, medium or hard. It works in every game and in teams. Each game module says where the computer should aim (`aim` in `GameModule`: a checkout or T20 in x01, the best open number in Cricket, the next number in Around the World, its own or the weakest player's double in Killer, the next number round the board in Hare and Hounds). A shared thrower in `web/src/engine/computer.ts` then scatters the dart around that point on a board model, more widely the easier the level. Its darts go into the dart log like anyone's, so replay, resume and undo need no special case. Undo goes back to the last person's dart, taking the computer's darts after it too.

### Saga (Þjóðsaga)

A co-operative adventure in `web/src/games/saga/`: the party meets foes from Icelandic folklore and ends with the dragon who guards the East. Two darts attack and the third defends; at a fork, the left or right half of the board picks the path. The foes are drawn when the game starts (Grýla only at Christmas), so replay, resume and undo work as in every game. All the numbers for how hard and how long it is are in `tuning.ts`, and `balance.test.ts` plays seeded games with easy computers to check them.

A game played together sets `"party": true` in its config, which records everyone as one team, so the stats count the game but no match or win. Its module gives an `Ending` for the results in place of a winner.

### Ghost game (Draugaleikurinn)

A second co-operative adventure, in `web/src/games/draugar/`, beside Þjóðsaga and separate from it. In the famine year 1784 the party travels from Eyrarbakki to Forsæludalur, calms ghosts from the folk tales on the way and then wrestles Glámur. A game is 2, 4 or 7 ghosts long.

| File                              | What                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `tuning.ts`                       | Every number for how hard and how long it is                                 |
| `ghosts.ts`, `journey.ts`         | The ghosts and the ways to calm them; the map and which paths are open       |
| `heroes.ts`, `rules.ts`           | The eight heroes; the rules' small parts, shared with the screen             |
| `draugar.ts`                      | The game itself, one dart at a time                                          |
| `aim.ts`                          | What a computer aims at                                                      |
| `i18n/locales/draugar.{is,en}.ts` | All its texts, in an i18next namespace of their own. Icelandic is the source |

All chance, the ghosts' own throws included, comes from one seed settled when the game starts and the number of darts thrown, so replay, resume and undo give the same game. `balance.test.ts` plays seeded games to check the win rates and lengths.

The story only stops the game when there is news (`isNews` in `rules.ts`): someone comes or goes, a way is taken for the first or second time, or courage breaks. Any other turn is summed up in a line on the thrower's card. A calmed ghost gets the whole screen (`Moment.tsx`).

Before a turn's last dart the ghost shows how much courage it threatens, and the hero defends or goes on calming. That choice is kept with the dart as `alt` (a plus in the API's compact dart log), so replay and undo know it; other games never set it. Below 20 courage a hero has two darts, and at 0 they hide until the foe is dealt with or flee for good, as set up before the game (`zero`).

The scoreboard can hold the game while there is something to read, through `onHold`: `'computer'` stops only the computers, `'everyone'` the pad as well. Other games leave it out. The intro is `components/Slides`, which any game can use.

### Sign-in

One email-and-password account per household. Accounts live in the `Users` table, sessions in `Sessions` and failed sign-ins in `LoginAttempts`.

| Endpoint                              | What                                                  |
| ------------------------------------- | ----------------------------------------------------- |
| `POST /api/account/register`          | Create the household's account and sign in            |
| `POST /api/account/login`             | Sign in (`401` for a wrong email or password alike)   |
| `GET /api/account/me`                 | Who is signed in on this device, or `401`             |
| `POST /api/account/logout`            | Sign out this device                                  |
| `POST /api/account/logout-everywhere` | Sign out every device                                 |
| `POST /api/account/password`          | Change the password; every other device is signed out |

- **Passwords** are hashed with ASP.NET Core Identity's `PasswordHasher`.
- **Sessions:** a random 32-byte token goes in the `ezd_session` cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/api`, lasting 30 days and renewed when used. Only the token's SHA-256 is stored.
- **Lockout:** five failed sign-ins within 15 minutes lock that email out for 15 minutes, whether or not it has an account.
- **Same-site check:** requests that change something must come from the app's own pages, judged by the browser's `Sec-Fetch-Site` header, or `Origin` in older browsers.
- **No clash with Static Web Apps:** the routes and cookie stay clear of its own `/.auth/*` routes and cookies.

Under `func start` locally, an `X-Household-Id` header also stands in for a session, to try the household API without an account:

```bash
curl -H 'X-Household-Id: test' http://localhost:7071/api/players
```

### Provisioning (one time, or after changing `infra/`)

```bash
az group create --name ez-rg-darts --location westeurope
```

```bash
az deployment group create --resource-group ez-rg-darts --parameters infra/main.bicepparam
```

Then give GitHub Actions the deployment token:

```bash
az staticwebapp secrets list --name ez-stapp-darts --resource-group ez-rg-darts --query properties.apiKey -o tsv | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN --repo kromby/ez.darts
```

Re-running the deployment is safe. It also re-applies the `StorageConnectionString` app setting, which picks up a rotated storage key.
