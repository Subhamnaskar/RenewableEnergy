import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AccountProvider } from './lib/account'
import { ProgressProvider } from './lib/progress'
import { SettingsProvider } from './lib/settings'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <AccountProvider>
          <ProgressProvider>
            <App />
          </ProgressProvider>
        </AccountProvider>
      </SettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)
