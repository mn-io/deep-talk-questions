# Agent guide

Context for coding agents. What the app does, how to run and deploy it: [README.md](README.md).

**Contents:** [Stack](#stack) · [Commands](#commands) · [Structure](#structure) · [Invariants](#invariants) · [Conventions](#conventions) · [Pitfalls](#pitfalls) · [Workflow](#workflow)

## Stack

| Part         | Choice                                                      |
| ------------ | ----------------------------------------------------------- |
| Framework    | Angular 22: standalone, zoneless, OnPush (default), signals |
| Language     | TypeScript 6, strict                                        |
| Tests        | Vitest with jsdom (`@angular/build:unit-test`)              |
| Lint, format | angular-eslint, Prettier                                    |
| Hosting      | Static files on S3 (`aws-deploy.sh`)                        |

No router, no backend, no UI library. UI text and questions are German; code is English.

## Commands

| Command          | Does                        |
| ---------------- | --------------------------- |
| `npm start`      | Dev server on port 4200     |
| `npm test`       | Unit tests, single run      |
| `npm run lint`   | ESLint and Prettier check   |
| `npm run format` | Apply Prettier              |
| `npm run build`  | Production build to `dist/` |

Run test, lint and build before claiming a change works.

## Structure

| File in `src/app/`                 | Purpose                                                |
| ---------------------------------- | ------------------------------------------------------ |
| `quiz/models.ts`                   | Catalogue and state types                              |
| `quiz/catalogue-parser.ts`         | Markdown to catalogue, content hash                    |
| `quiz/catalogue-loader.service.ts` | Fetches `questions.md`                                 |
| `quiz/quiz-state.ts`               | Pure state transitions; all game rules                 |
| `quiz/state-storage.service.ts`    | Reads and writes `localStorage`                        |
| `quiz/quiz-store.ts`               | Signal store: loading, derived values, actions         |
| `app.*`                            | Page layout, navigation, reset                         |
| `catalogue-item/`                  | One category; presentational (inputs and outputs only) |
| `click-throttle.ts`                | `(appThrottleClick)` output                            |

Data flows one way: component → store action → `quiz-state` function → new state → saved.

## Invariants

- State is immutable. A transition that changes nothing returns the same object.
- The shown question is always marked as asked.
- The persisted `State` shape, the storage key `state` and the SHA-224 hash of the file must stay compatible, or users lose their progress.
- Saved state is untrusted: it goes through `isStateFor` before use.
- Progress from another tab is adopted, never saved back (the tabs would ping-pong).

## Conventions

- New rules go into `quiz-state.ts` as pure functions with a spec; randomness is injected (`Random`).
- File and class names follow the current Angular style guide: no `.component` or `.service` suffix.
- Components hold no game logic and do not touch `localStorage`.
- Colors that differ between light and dark use `light-dark()` in `src/styles.css`.

## Pitfalls

- Node 25+ has its own `localStorage` global that hides jsdom's: stub it in tests (see `quiz-store.spec.ts`).
- `src/index.html` loads a visit counter image from a live endpoint. Block that request in automated browser checks.
- `public/questions.md` is excluded from Prettier.

## Workflow

- Work on a branch; one commit per task, Conventional Commit style.
- No push, merge or deploy without permission.
- Tests: unit tests, plus a manual browser check of the main flows. No end-to-end suite.
