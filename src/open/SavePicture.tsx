import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { Gift } from '../gift/types'
import { drawPicture, wayToSave } from './picture'

/** Keeps the letter as a picture. It is drawn in this browser and sent nowhere. */
export function SavePicture({ gift, page }: { gift: Gift; page: RefObject<HTMLElement | null> }) {
  const drawn = useRef<Promise<File>>(undefined)
  const dialog = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState('')
  const [help, setHelp] = useState('')

  const draw = useCallback(() => {
    drawn.current ??= drawPicture(gift, page.current!.querySelector<HTMLElement>('.sheet-page')!)
    // After a failure the next press tries again.
    drawn.current.catch(() => { drawn.current = undefined })
    return drawn.current
  }, [gift, page])

  // Ready before the press: Safari only opens the share menu right after one.
  useEffect(() => {
    const timer = setTimeout(() => void draw().catch(() => undefined), 300)
    return () => clearTimeout(timer)
  }, [draw])

  useEffect(() => {
    if (shown) dialog.current?.showModal()
  }, [shown])

  const save = async () => {
    setHelp('')
    try {
      const file = await draw()
      const phone = matchMedia('(pointer: coarse)').matches
      const way = wayToSave(phone, navigator.canShare?.({ files: [file] }) ?? false)
      if (way === 'download') return download(file)
      if (way === 'share') {
        try {
          return await navigator.share({ files: [file] })
        } catch (error) {
          // Closing the share menu is not a failure.
          if (error instanceof DOMException && error.name === 'AbortError') return
        }
      }
      setShown(await dataUrl(file))
    } catch {
      setHelp('The picture didn’t work. Take a screenshot instead.')
    }
  }

  return (
    <>
      <button type="button" className="button small" onClick={save}>Save as picture</button>
      {help && <p className="note" role="alert">{help}</p>}
      {shown && (
        <dialog ref={dialog} className="picture" aria-label="Your letter as a picture" onClose={() => setShown('')}>
          <img src={shown} alt="Your letter" />
          <p>Press and hold the picture to save it.</p>
          <button type="button" className="button small" onClick={() => dialog.current?.close()}>Close</button>
        </dialog>
      )}
    </>
  )
}

function download(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** The site's security rules allow pictures as data, not as blobs. */
function dataUrl(file: File): Promise<string> {
  return new Promise((done, failed) => {
    const reader = new FileReader()
    reader.onload = () => done(reader.result as string)
    reader.onerror = () => failed(reader.error)
    reader.readAsDataURL(file)
  })
}
