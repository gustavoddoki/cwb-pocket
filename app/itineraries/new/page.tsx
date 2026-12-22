import { connection } from 'next/server'
import { isGuideEnabled } from '@/services/guide/provider'
import ItineraryForm from './ItineraryForm'

export default async function NewItineraryPage() {
  await connection()
  return <ItineraryForm guideEnabled={isGuideEnabled()} />
}
