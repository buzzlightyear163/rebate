import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource-variable/bricolage-grotesque/index.css'
import './styles/studio.css'
import './styles/overrides.css'
import { WalletProvider } from './hooks/wallet'
import { ProductProvider } from './product/routes'
import { AppRoutes } from './routes/AppRoutes'

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <BrowserRouter>
      <WalletProvider>
        <ProductProvider>
          <AppRoutes />
        </ProductProvider>
      </WalletProvider>
    </BrowserRouter>
  </StrictMode>,
)
