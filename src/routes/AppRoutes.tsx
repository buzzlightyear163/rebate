import { Route, Routes } from 'react-router-dom'
import type { PageConfig } from '../config/types'
import { Layout } from '../layouts/Layout'
import { CardsPage } from '../pages/CardsPage'
import { DocsPage } from '../pages/DocsPage'
import { ExamplesPage } from '../pages/ExamplesPage'
import { Home } from '../pages/Home'
import { NotFound } from '../pages/NotFound'
import { PathPage } from '../pages/PathPage'
import { StatusPage } from '../pages/StatusPage'
import { StepsPage } from '../pages/StepsPage'
import { productRoutes } from '../product/routes'
import { site } from '../site.config'

function render(page: PageConfig) {
  switch (page.type) {
    case 'steps':
      return <StepsPage page={page} />
    case 'docs':
      return <DocsPage page={page} />
    case 'path':
      return <PathPage page={page} />
    case 'cards':
      return <CardsPage page={page} />
    case 'examples':
      return <ExamplesPage page={page} />
    case 'status':
      return <StatusPage page={page} />
    case 'custom':
      return page.element
  }
}

const routes = [...productRoutes, ...site.pages.map((p) => ({ path: p.path, title: p.title, element: render(p) }))]
/** "/reports/:id" → "/reports/*" for title lookup. */
const titles = Object.fromEntries(routes.map((r) => [r.path.replace(/\/:[^/]+.*$/, '/*'), r.title]))

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout titles={titles} />}>
        <Route index element={<Home />} />
        {routes.map((r) => (
          <Route key={r.path} path={r.path.slice(1)} element={r.element} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
