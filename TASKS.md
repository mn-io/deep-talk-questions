# Review task list (2026-12-23)

All tasks are done except **9** (keep progress when `questions.md` changes), which was left out on request.
The tables below describe the findings before the work.

**Contents:** [Fix first](#1-fix-first) · [Upgrade](#2-upgrade) · [Bugs](#3-bugs) · [Cleanup](#4-cleanup) · [Optional](#5-optional)

Checked: **verified** = reproduced by running it, **read** = found in the code only.

## 1. Fix first

| # | Task | Why | Checked |
|---|---|---|---|
| 1 | `aws-deploy.sh`: add `set -euo pipefail`, build with the local CLI | No error check: if the build and then `cd` fail, `aws s3 sync .` uploads the whole repo, including `.git`, to the bucket. A failed build with an old `dist/` deploys stale files | read |

## 2. Upgrade

| # | Task | Detail | Checked |
|---|---|---|---|
| 2 | Angular 19 → 22, one major at a time with `ng update` | Needs TypeScript 6.0 and Node ^22.22.3, ^24.15 or >=26 (local: 26.13.1). 9 audit findings in production deps, 94 in total | verified |
| 3 | FontAwesome 6 → 7, `angular-fontawesome` 1 → 5 | Version 5 is the one for Angular 22 | verified |
| 4 | Replace `js-sha256` with a small local hash or Web Crypto | Build warns it is not ESM. A changed hash must not wipe saved progress (see 9) | verified |
| 5 | Move to the `@angular/build` builder, go zoneless, drop `zone.js` | After 7 | read |
| 6 | Rename `.npmrc` to `.nvmrc` and set a current Node version | It holds `v22.11.0`; npm warns on every command | verified |

## 3. Bugs

| # | Task | Symptom | Checked |
|---|---|---|---|
| 7 | Make state updates immutable, derive with `computed` | `asked` and `selected` are changed in place; the current question is saved one step late. Breaks with OnPush/zoneless | verified |
| 8 | Handle invalid saved state | Broken `localStorage` entry: empty app, "Nr. 1 von 0", "≈ NaN%", until storage is cleared by hand | verified |
| 9 | **Skipped:** keep progress when `questions.md` changes | Any edit, even a typo fix, resets all progress | read |
| 10 | Handle failed loading of `questions.md` | No error message, same empty screen | read |
| 11 | "Zufall Alle" must respect the selection | With no category selected the button stays enabled and does nothing | verified |
| 12 | Disable "zurück"/"weiter" at the ends | Buttons do nothing without feedback | read |
| 13 | Fix overflow on narrow screens | 320 px wide: content is 330 px | verified |
| 14 | Fix typos in `questions.md` (after 9) | "bebaupten", "würdet du", "Rolle spiele Liebe", "etwas, dass du", missing "?" after "Oder andersherum" | read |

## 4. Cleanup

| # | Task | Detail |
|---|---|---|
| 15 | Add tests (none exist, `npm test` fails) | Vitest instead of Karma; state manager and parser |
| 16 | Remove unused code and packages | router, animations, `platform-browser-dynamic`, brand and regular icons, debounce output, commented code |
| 17 | Simplify `StateManager` and components | No static shared signal, no try/catch as control flow, `output()`, typed events |
| 18 | Add ESLint and Prettier | with `npm run lint` |
| 19 | Rewrite `README.md` | Currently the CLI boilerplate |

## 5. Optional

Not bugs; only if wanted.

| # | Task |
|---|---|
| 20 | Accessibility: keyboard-usable question list, labels for category checkboxes |
| 21 | Scroll to the question after picking one from a list |
| 22 | Deploy: `--delete`, no-cache header for `index.html` and `questions.md` |
| 23 | Visit counter image: add `alt=""` and hide it |
| 24 | Dark mode |
