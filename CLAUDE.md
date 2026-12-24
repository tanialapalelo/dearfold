# Dearfold

Write a letter, gift-wrap it, send it as a link. The receiver unties the ribbon and tears the paper to read it.

## Read before changing anything
1. `docs/design.md`: what is being built and why. If another document disagrees with it, it wins
2. `docs/standards.md`: how code, tests and pull requests look here
3. `docs/screens/`: a picture of every screen, for a computer and a phone

## Commands

| Command | Does |
|---|---|
| `npm ci` | Installs everything. Once: `npx playwright install chromium` |
| `make dev` | The app with live reload, on port 5173 |
| `make check` | Everything CI checks, except the secret scan and the dependency check |
| `docker compose up -d --build` | The site as on the server, on port 3050 |
| `npx vitest run src/gift` | Some unit tests |
| `npx playwright test e2e/open.spec.ts` | One browser test file |

## Where things are

| Folder | Holds |
|---|---|
| `src/gift` | The gift: its type, the lists to choose from, the link and the draft |
| `src/art` | Everything that draws: cards, the sheet, papers, ribbon, parcel, tag |
| `src/open` | The receiver's page |
| `src/count.ts` | Counting visits. The only thing that sends anything |
| `deploy` | The web server's settings and headers |
| `src/make` | The sender's page. One folder per step in `src/make/steps` |

## Who builds what
Tickets labelled `ready-for-agent` are built by the factory, see `docs/issue-tracker.md`. Its agents follow `.github/factory/*.md`. Only the maintainer merges.

## This repo is public
No secrets, personal details, server details or private notes in code, docs, commits or pull requests.
