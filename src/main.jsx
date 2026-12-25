import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import './styles/base.css'
import './styles/catalog.css'
import { LibraryProvider } from './context/Library.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LibraryProvider><App /></LibraryProvider>
  </StrictMode>,
)
