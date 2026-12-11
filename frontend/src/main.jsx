import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { OfficeProvider } from './context/OfficeContext.jsx'

createRoot(document.getElementById('root')).render(
  <OfficeProvider>
    <App />
  </OfficeProvider>,
)
