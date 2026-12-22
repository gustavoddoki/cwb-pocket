import type { LatLng, Establishment, ItineraryItem } from '@/types'
import { getTimeEstimate, shouldAddMealBreak } from './time-allocation'
import { haversineDistance } from './cost-calculator'

// Select the nearest unvisited stop that fits the remaining time.
export function generateRoute(
  establishments: Pick<Establishment, 'id' | 'category' | 'latitude' | 'longitude'>[],
  startPoint: LatLng,
  maxDurationHours: number,
  startTime: Date
): ItineraryItem[] {
  const items: ItineraryItem[] = []
  const visited = new Set<string>()
  let currentLocation = startPoint
  let totalTime = 0
  let mealBreakAdded = false
  const maxDurationMinutes = maxDurationHours * 60

  while (totalTime < maxDurationMinutes) {
    let nearest: (typeof establishments)[number] | null = null
    let minDistance = Infinity

    for (const est of establishments) {
      if (visited.has(est.id)) continue

      const distance = haversineDistance(currentLocation, {
        lat: est.latitude,
        lng: est.longitude,
      })

      // Estimate walking time at 5 km/h.
      const timeAtLocation = getTimeEstimate(est.category)
      const travelTime = (distance / 1000 / 5) * 60
      const totalItemTime = timeAtLocation + travelTime

      const projectedTime = totalTime + totalItemTime
      const mealBreak = !mealBreakAdded && shouldAddMealBreak(startTime, projectedTime) ? 60 : 0
      if (projectedTime + mealBreak <= maxDurationMinutes && distance < minDistance) {
        minDistance = distance
        nearest = est
      }
    }

    if (!nearest) break

    const timeSpent = getTimeEstimate(nearest.category)
    items.push({
      id: `item-${items.length + 1}`,
      establishment_id: nearest.id,
      order: items.length + 1,
      time_spent_estimate: timeSpent,
      transport_mode: 'walking',
    })

    visited.add(nearest.id)
    currentLocation = {
      lat: nearest.latitude,
      lng: nearest.longitude,
    }
    totalTime += timeSpent + (minDistance / 1000 / 5) * 60

    if (!mealBreakAdded && shouldAddMealBreak(startTime, totalTime)) {
      totalTime += 60
      mealBreakAdded = true
    }
  }

  return items
}
