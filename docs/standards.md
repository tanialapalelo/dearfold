# Code standards

Short on purpose. ESLint and TypeScript check the rest.

## Promises that must not break
- **A letter that was sent keeps opening.** Never change the format in `src/gift/link.ts`, and never rename, reuse or remove an ID in `src/gift/catalog.ts`. The first entry of a list is the default for a new letter and for an ID this version does not know. The order may change, for example to put what is in season first; links and drafts name their choices, so they keep theirs. `link.test.ts` holds a real old link.
- **The letter never leaves the browser.** No request to another site, no server code. Only `src/count.ts` sends something, to our own address, and what it sends is written out there. Never add the address, the gift or anything typed to it. Fonts and pictures are files in this repo.
- **Text is only ever text.** Never `dangerouslySetInnerHTML` or `innerHTML`. Web addresses in a letter are not clickable.
- **The Content-Security-Policy in `deploy/headers.conf` stays strict.** `npm run preview` sends the same headers, so the browser tests find what it blocks. `style={{…}}` in React is fine; a `<style>` element or an inline script is not.

## Code
- Strict TypeScript, no `any`.
- A step gets `gift` and `update` from the page (`src/make/steps/types.ts`) and keeps only passing things, such as what is selected, in its own state. Never write to `localStorage` in a step.
- Limits come from `LIMITS` and `SHEET` in `src/gift/types.ts`, and choices from `catalog.ts`. Never repeat them.
- Use what is there: `CardArt` (with `alive` for one large card at most), `Sheet`, `Sticker`, `placed`, `letterStyle`, `WrappedGift`, `PaperSwatch`, and the classes `button`, `red`, `small`, `quiet`, `note` and `choices`.
- The styles of a step go in a CSS file next to it, imported by the step, with every class starting with the step's name (`wrap-papers`). Colours come from the variables in `src/styles.css`.
- Positions on the sheet are whole numbers in sheet units, not pixels. Divide by the scale of the sheet when something is dragged.

## Screens
- Works at 390 and 1280 wide, never scrolls sideways, and stays usable at 320.
- Real `<button>`, `<label>` and `<input>` elements, touch areas of at least 44 by 44, a visible focus ring. Choices show which one is chosen with `aria-pressed` or a radio input, not only with colour.
- Everything that can be dragged also works with buttons or keys.
- Plain words and sentence case. A message says what to do next.
- Sample names are only "you" and "me".

## Tests
- Write the test first and watch it fail. A bug fix starts with a test that shows the bug.
- Logic: Vitest, in `name.test.ts` next to the code. Pull logic out of a component into a plain function to test it.
- What people do: Playwright, in `e2e/<step>.spec.ts`. Each test runs at both sizes. Find things by role and name, as people do.
- Browser tests fail on a console error and on a request to another site. Copy that `beforeEach` from `e2e/make.spec.ts`.
- To start with a gift, put `encodeGift(…)` in `localStorage` under `dearfold.draft`, as in `e2e/make.spec.ts`.

## Commits and pull requests
- Conventional Commits, checked by `.githooks/commit-msg`. No `Co-Authored-By` lines.
- One ticket per pull request. The text says what changed, why, how it was tested, and what to read first.
- `make check` passes before you push.
