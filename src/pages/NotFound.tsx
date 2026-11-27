import { ErrorView } from '../components/States'
import { site } from '../site.config'

export function NotFound() {
  return <ErrorView message={site.notFound.message} cta={site.notFound.cta} />
}
