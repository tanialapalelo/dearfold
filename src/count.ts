/**
 * Counts visits in our own Umami. What is sent is written out here and never
 * read from the address, because the address of /open holds the whole letter.
 * Umami's own script is not used, so it cannot read the page either.
 */
const WEBSITE: string = import.meta.env.VITE_UMAMI_WEBSITE_ID ?? ''

/** False without Umami. Then nothing is counted, and the pages say nothing about it. */
export const COUNTS = WEBSITE !== ''

export type Page = '/' | '/open'
export type CountedEvent = 'unwrapped' | 'sent'

export function countBody(website: string, page: Page, event?: CountedEvent) {
  return {
    type: 'event',
    payload: {
      website,
      hostname: location.hostname,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      title: '',
      url: page,
      // Where someone found the site. Not for a letter: that is private.
      referrer: page === '/' && document.referrer ? new URL(document.referrer).origin : '',
      ...(event && { name: event }),
    },
  }
}

export function count(page: Page, event?: CountedEvent): void {
  if (!COUNTS || navigator.doNotTrack === '1') return
  void fetch('/count', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(countBody(WEBSITE, page, event)),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => undefined)
}
