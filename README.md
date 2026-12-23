# Deep Talk Questions

A single-page app that shows German conversation questions, one at a time, and remembers which ones have been asked.

**Contents:** [Features](#features) · [Run](#run) · [Questions](#questions) · [Deploy](#deploy) · [Development](#development)

## Features

- Step through questions or pick a random one, within a category or across the selected ones
- Select categories, or pick a question from a list
- Progress is kept in the browser (`localStorage`); no backend
- Keyboard shortcuts (access keys `p`, `n`, `r`, `a`), dark mode

## Run

Needs Node as in `.nvmrc`.

```bash
npm ci
npm start   # http://localhost:4200
```

## Questions

Edit `public/questions.md`: `#` starts a category, `-` is a question, other lines are ignored.

```markdown
## Selbstreflexion

- Wie gut kennst du dich selbst?
```

**Any change to this file resets every user's progress**, because saved state is bound to the file's hash.

## Deploy

```bash
./aws-deploy.sh   # builds and syncs to S3; needs a configured AWS CLI
```

The sync deletes files in the bucket that are not part of the build.

## Development

Commands, structure and conventions: [AGENTS.md](AGENTS.md).
