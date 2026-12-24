import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArtDefs } from './art/CardArt'
import { count } from './count'
import './fonts.css'
import { MakePage } from './make/MakePage'
import { OpenPage } from './open/OpenPage'
import './styles.css'

const isOpen = location.pathname.replace(/\/$/, '') === '/open'

count(isOpen ? '/open' : '/')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ArtDefs />
    {isOpen ? <OpenPage /> : <MakePage />}
  </StrictMode>,
)
