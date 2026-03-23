import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import QAApp from '../qa-app.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QAApp />
  </StrictMode>,
)
