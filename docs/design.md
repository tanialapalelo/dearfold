# Dearfold: design

**Dearfold.** Write a letter, gift-wrap it, send it as a link. The person who gets it unties the ribbon and tears the paper to read it. Screens: `docs/screens/`.

## Goals
1. Someone on a phone can write, wrap and share a letter in about three minutes without an account.
2. Untying and tearing feel like handling paper.
3. Nobody but the people holding the link can read the letter, including us.
4. A link sent today still opens after new cards and papers are added.

## Not in this version
More than 17 cards, more than 19 papers, stickers on the wrapping, the backup gift code with its "Open your letter" box, photos, music, accounts, scheduled sending, languages other than English.

## It has failed if
A letter is lost or cannot be opened, letter text reaches a server, or the tearing looks like a fade-out.

## How it is built
- Vite, React, TypeScript. A static site in a small nginx container on our own server. No server code, no database, no secrets.
- Two pages: `/` (the sender's five steps) and `/open` (the receiver).
- Tests: Vitest for logic, Playwright for the whole flow at 1280×800 and 390×844.
- npm, versions pinned, `make check` = lint, typecheck, unit tests, build, Playwright.
- Public repo `tanialapalelo/dearfold`. Agents open pull requests; only the maintainer merges.

## The gift
One `Gift` object holds everything. The editor changes it, the link carries it, the receiver page draws it.

| Part | Rule |
|---|---|
| Card | ID of one of 17 designs |
| Letter | Up to 1,000 characters, line breaks kept |
| Font, ink | ID of one of 24 fonts, one of 20 colours |
| Stickers | Up to 20: sticker ID, x, y, size, rotation |
| Added text | Up to 5: up to 60 characters, x, y, size, rotation; uses the letter's font and ink |
| Paper, ribbon, ribbon colour, tape | IDs: 19 papers; bow, flat band, twine, none; 13 colours; tape clear, gold stars, red, washi or holly |
| Inside print | Up to 24 characters, printed over and over on the inside of the wrapping paper. May be empty |
| Tag | For and From, up to 30 characters each. Either may be empty |

- **The page is one sheet.** The inside of the card is laid out at a fixed width of 360 units and scaled as a whole to the screen. Letter, stickers and added text share that sheet, so lines break in the same places and stickers stay on the same words everywhere.
- Positions are whole numbers on that sheet.
- Characters are counted the way browsers count them for `maxlength` (UTF-16 units), so an emoji counts as two or more.
- Stickers and added text go on the inside of the card, around and over the letter.
- IDs are short strings that are never reused or renamed. A well-formed but unknown ID draws the default for that part. A wrong type, range or length is an error (see The link).
- A long letter makes the sheet taller, up to three times its normal height, and it scrolls with everything on it. Text never shrinks.

## The link
`https://<address>/open#1.<data>`
- `1` is the format version. `<data>` is compact JSON, compressed (deflate, `fflate`), then base64url.
- Everything is after `#`. Browsers do not send that part to the server.
- Decoding is strict: at most 12,000 characters in, at most 32 KB out (stop while unpacking, not after), then every field's type, range and length is checked. Anything wrong shows "This letter didn't arrive whole", with the advice to ask the sender to copy the link again.
- A link never ends in `-` or `_`: some apps leave those out when they turn text into a link. A space after the JSON changes the end.
- A test proves that the largest gift the editor allows, filled with text that compresses badly, still fits. Send also decodes its own link before showing it.
- Over 2,000 characters, Send adds a note and still lets them send: "This is a long link. Some apps cut long links, so ask them to tell you if it doesn't open."

## The sender's five steps
A step indicator is on top; Back and Next are at the bottom, within thumb reach. Steps can be revisited. The draft saves to `localStorage` on every change; "Start over" asks first, then deletes it.

1. **Card.** Three kinds, one shown at a time: 6 New Year cards, 6 Christmas cards, and "Any day" with birthday, love, thank you, just because and a blank one. A new letter starts with the first card of the season. All are original cut-paper art drawn as SVG.
2. **Letter.** Type straight onto the open card. It starts empty with a placeholder. 24 fonts under three kinds (Handwriting, Fancy, Printed), 20 colours that are all readable on the card, character counter. Next is off while the letter is empty, and says why.
3. **Decorate.** 132 stickers of eight kinds (New Year, Christmas, animals, love, dreamy, garden, food, moods), one kind shown at a time, plus "Add text". Tap to add; drag, resize, rotate, delete. Every action also works with buttons or keys. Can be skipped.
4. **Wrap.** 19 papers, ribbon style and colour, tape, the words printed inside the paper, and the tag. The gift updates live.
5. **Send.** The wrapped gift, the link with "Copy link", a message with "Copy message", the phone's own share menu where it exists, and "Try opening it", which opens the real receiver page in a new tab. Text says: "Anyone with this link can read the letter."

If copying is blocked, the text is selected and the page says to copy it by hand. There are no submitted forms and no email-only links.

## The receiver
1. "You have a letter", the wrapped gift, the tag. It stirs from time to time until it is touched. Sound starts only after a first touch; the mute button is always visible and remembered.
2. Touch the ribbon: one loop after the other is pulled through, then the ribbon falls like cloth (about a second). With ribbon "none" this step is skipped.
3. Tap or drag on the paper: a strip follows the finger, folds over and shows the words printed inside. It comes off with a ragged white edge and drifts down. A tap tears a strip by itself. The hole shows a shadow and the card below. When more than half is gone, the rest falls by itself.
4. "Unwrap it for me" does steps 2 and 3 by itself and is always available. It is also the keyboard and screen-reader way.
5. The card front shows, then opens like a book. The letter writes itself, with "Show it all" to skip. The open card can be turned a little by dragging. "Read it again", "Save as picture" and "Write one back" follow.
6. "Save as picture" draws the letter, its stickers and texts on a picture in the paper's colour (`src/open/picture.ts`), in the browser. A phone opens its share menu, a computer downloads it. Where neither works, as in some in-app browsers, the picture is shown to press and hold. The link is never in the picture.

With "reduce motion" on, untying and tearing are short fades. The letter is real text that a screen reader can read.

## Feel
- Soft and airy, for anyone to send to anyone. Butter yellow behind everything with our own mega mendung clouds in cream, milk-white pages and buttons, berry for words and the main button. Pastels on the papers and cards. Round pill buttons, faint warm shadows, nothing dark or heavy. Headings in Borel, everything else in Quicksand. Use the variables in `src/styles.css`. This look is our own.
- Every paper has its own `sky`: `useSky(gift.paper)` colours the whole page, on both pages, and it changes at once when another paper is picked. Berry text is readable on each of them.
- Large lettering is part of the picture. On a wide screen "You have" and "a letter" stand large on both sides of the gift. Every card except the blank one has a greeting.
- The pictures in `docs/screens/` show what goes where. Their colours and lettering are from before: follow this section and the receiver page instead.
- Papers: mega mendung (first), fireworks, gold stars, streamers, balloons, tartan, holly, gingerbread, silk check in the Bugis-Makassar style, pine, candy stripe, kraft, snow, hearts, gingham, starlight, daisies, confetti, little bows. No kawung or parang: both appear in lists of patterns once reserved for royalty.
- The tag hangs on a string and swings.
- Paper is printed pattern plus grain, creases and soft light. Ribbon is slim and drawn flat (`src/art/fabric.ts`): one color, a darker inside, a fine line along each edge, open loops that the paper shows through. Two ribbons have slanted stripes. No shine and no computed light.
- Paper and tearing are drawn on a canvas. Every strip has its own shape; nothing is cut in advance until the last pieces fall.
- Sounds (rip, ribbon, reveal) are generated in the browser, so there are no audio files or licences.
- Works on current Safari, Chrome and Firefox, phone and desktop, and must open inside the Instagram and WhatsApp browsers. If sound, sharing or copying is missing there, the rest still works. Never scrolls sideways.

## Security and privacy
- Letters, names and added text are drawn as plain text only. Web addresses in a letter are not clickable. There is no way to add a link or an outside image.
- Response headers: a strict Content-Security-Policy (own files only, no inline scripts, cannot be framed), `Referrer-Policy: no-referrer`, `nosniff`, and `noindex` on `/open`.
- No outside requests. Visits are counted in our own Umami, through our own address: the page (`/` or `/open`), "sent", "unwrapped", browser, language, screen size and rough location. Never the letter, the names, the link or its data, and Umami's script is not loaded. Fonts and stickers are served from our own site.
- Link previews are the same for every letter and hold no names.
- The receiver page has a quiet line: "Written by whoever sent you this link. Dearfold never asks for passwords or money."
- When visits are counted, the first step says so, and the receiver page does once the letter is read.
- Known limits, stated on the site: the link is not encrypted, it stays in browser history, and a sent letter cannot be taken back.
- CI has secret scanning and a dependency check. Inspiration is credited by link in `CREDITS.md`; no art, lettering, prompt text or code is copied from other creators. Only openly licensed fonts (OFL) and stickers (Microsoft Fluent Emoji, MIT), listed in `CREDITS.md`.

## Address
Sent letters point at the address of this site, so that address has to stay.
