# Dearfold

Write a letter, wrap it like a gift and send it as a link. The person who gets it unties the ribbon and tears the paper to read it.

![A gift in mega mendung paper with a gold ribbon](docs/screens/arrive-computer.jpg)

## How it works
- The whole gift is in the link, after the `#`. Browsers do not send that part to a server, so nobody but the people holding the link can read the letter.
- There is no account, no database and no request to another site.
- Visits are counted without cookies in the maintainer's own [Umami](https://umami.is): which of the two pages was opened, that a gift was sent or unwrapped, the browser, language, screen size and rough location. Never the letter, the names or the link. [`src/count.ts`](src/count.ts) is all of it, and it does nothing when the browser asks not to be tracked.
- The paper, the ribbon and the tearing are drawn on a canvas. The sounds are made in the browser.

Good to know: the link is not encrypted, it stays in the browser history, and a letter that was sent cannot be taken back.

## Run it
Needs Node 24.

```bash
npm ci
npx playwright install chromium
make dev
```

`make check` runs the linter, the unit tests, the build and the whole flow in a real browser at computer and phone size.

## Host it
```bash
docker compose up -d --build
```

It listens on `127.0.0.1:3050`. Put a web server with HTTPS in front of it: [`deploy/site.conf.example`](deploy/site.conf.example). To count visits, set `UMAMI_WEBSITE_ID` before building.

## How it is made
The unwrapping was built by hand with an AI assistant. The five steps for the sender are built by a small software factory on GitHub Actions: a ticket gets a label, an agent writes a pull request, two others test and review it, and a person merges. The instructions of the agents are in [`.github/factory`](.github/factory), the design is in [`docs/design.md`](docs/design.md).

## Licence
The code and the card art are under the [MIT licence](LICENSE). Fonts, stickers and inspiration are listed in [CREDITS.md](CREDITS.md).
