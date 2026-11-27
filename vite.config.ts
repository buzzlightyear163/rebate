import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { brand } from './src/brand'
import { theme } from './src/theme'
import { retheme, shiftColor } from './vite/retheme'

/** Recolors studio.css and overrides.css from src/theme.ts (write overrides in the lavender base palette). */
function studioTheme(): Plugin {
  return {
    name: 'studio-theme',
    enforce: 'pre',
    transform(code, id) {
      if (/\/styles\/(studio|overrides)\.css$/.test(id.split('?')[0])) return { code: retheme(code, theme), map: null }
    },
  }
}

/** Fills %BRAND_*% placeholders in index.html from src/brand.ts. */
function brandHtml(): Plugin {
  const values: Record<string, string> = {
    BRAND_NAME: brand.name,
    BRAND_HOME_TITLE: brand.homeTitle,
    BRAND_DESCRIPTION: brand.description,
    BRAND_OG_DESCRIPTION: brand.ogDescription,
    BRAND_MARK: brand.mark,
    BRAND_THEME_COLOR: shiftColor('#f1eff8', theme),
  }
  return {
    name: 'brand-html',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace(/%(BRAND_[A-Z_]+)%/g, (m, key: string) => (key in values ? values[key].replace(/"/g, '&quot;') : m)),
    },
  }
}

/** Serves/emits /manifest.webmanifest from src/brand.ts. */
function brandManifest(): Plugin {
  const json = () =>
    JSON.stringify({
      name: brand.name,
      short_name: brand.name,
      start_url: '/',
      display: 'standalone',
      background_color: shiftColor('#f1eff8', theme),
      theme_color: shiftColor('#f1eff8', theme),
      icons: [
        { src: '/assets/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/assets/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    })
  return {
    name: 'brand-manifest',
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(json())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: json() })
    },
  }
}

export default defineConfig({
  plugins: [studioTheme(), brandHtml(), brandManifest(), react()],
  server: { port: 5173, open: true },
})
