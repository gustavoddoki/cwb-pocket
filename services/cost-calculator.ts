import { LatLng } from '@/types'

// Taxas base por km (em R$)
const BASE_RATE_PER_KM = 2.0
const BASE_FARE = 2.5

// Fatores de horário
const PEAK_MULTIPLIERS: Record<string, number> = {
  morning: 1.4, // 7h-9h
  afternoon: 1.4, // 17h-19h
  night: 1.2, // 22h-6h
  normal: 1.0,
}

export function getTimeMultiplier(date: Date): number {
  const hour = date.getHours()

  if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 19)) {
    return PEAK_MULTIPLIERS.morning
  }
  if (hour >= 22 || hour < 6) {
    return PEAK_MULTIPLIERS.night
  }
  return PEAK_MULTIPLIERS.normal
}

export function calculateTripCost(distanceMeters: number, date: Date): number {
  const distanceKm = distanceMeters / 1000
  const multiplier = getTimeMultiplier(date)

  return BASE_FARE + distanceKm * BASE_RATE_PER_KM * multiplier
}

export function haversineDistance(point1: LatLng, point2: LatLng): number {
  const R = 6371e3 // Raio da Terra em metros
  const lat1 = point1.lat * (Math.PI / 180)
  const lat2 = point2.lat * (Math.PI / 180)
  const deltaLat = (point2.lat - point1.lat) * (Math.PI / 180)
  const deltaLng = (point2.lng - point1.lng) * (Math.PI / 180)

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // Distância em metros
}
