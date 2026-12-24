import { useEffect } from 'react'
import { PAPERS, pick } from '../gift/catalog'

/** Gives the whole page the color that goes with this wrapping paper. */
export function useSky(paper: string): void {
  useEffect(() => {
    document.documentElement.style.setProperty('--table', pick(PAPERS, paper).sky)
    return () => {
      document.documentElement.style.removeProperty('--table')
    }
  }, [paper])
}
