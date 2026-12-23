import { loadCatalog } from '@/lib/catalog'
import Explorer from './Explorer'

export default async function CityGuide({ featured = false }: { featured?: boolean }) {
  return <Explorer featured={featured} places={await loadCatalog()} />
}
