import { loadCatalog } from '@/lib/catalog'
import { isGuideEnabled } from '@/services/guide/provider'
import ItineraryForm from './ItineraryForm'

export default async function NewItineraryPage() {
  return <ItineraryForm places={await loadCatalog()} guideEnabled={isGuideEnabled()} />
}
