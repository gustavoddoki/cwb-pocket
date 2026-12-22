import type { EstablishmentCategory } from '@/types'
import { CURITIBA_TIME_ZONE } from '@/lib/curitiba'

// Estimated visit duration in minutes
const TIME_ESTIMATES: Record<EstablishmentCategory, number> = {
  restaurant: 90,
  cafe: 45,
  bar: 120,
  museum: 120,
  park: 120,
  landmark: 60,
  shop: 45,
  hotel: 0,
  other: 60,
}

export function getTimeEstimate(category: EstablishmentCategory): number {
  return TIME_ESTIMATES[category] || 60
}

const CURITIBA_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: CURITIBA_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function shouldAddMealBreak(
  currentTime: Date,
  durationMinutes: number
): boolean {
  const [hours, minutes] = CURITIBA_CLOCK.format(currentTime).split(':').map(Number)
  const hour = hours + minutes / 60
  const endHour = hour + durationMinutes / 60

  // Check whether the itinerary crosses a meal window.
  const lunchBreak = (hour < 12 && endHour > 12) || (hour < 14 && endHour > 14)
  const dinnerBreak = (hour < 19 && endHour > 19) || (hour < 21 && endHour > 21)

  return lunchBreak || dinnerBreak
}
