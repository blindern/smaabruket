/// <reference lib="dom" />

import { createRoot } from 'react-dom/client'
import './app.css'
import Calendar from './Calendar'
import { setupDialog } from './dialog'
import Images from './Images'
import { setupMenu } from './menu'

createRoot(document.getElementById('smaabruket-images')!).render(<Images />)
createRoot(document.getElementById('smaabruket-calendar')!).render(<Calendar />)

setupMenu()
setupDialog()
