import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { startSync } from './lib/accounts'
import { useStore } from './lib/store'
import './index.css'

startSync()
// Put the course in the library, and pick up sets added since the last visit.
// ponytail: matches by set title, so edits to an existing set only reach new
// visitors. Merge by card id here if corrections must reach everyone.
useStore.getState().loadSamples()
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
