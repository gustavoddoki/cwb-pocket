'use server'

import { LatLng } from '@/types'
import { redis } from '@/lib/redis'

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

export async function geocodeAddress(address: string): Promise<LatLng> {
  if (!GOOGLE_MAPS_API_KEY) throw new Error('Geocoding is not configured.')

  const cacheKey = `geocode:${address.toLowerCase().replace(/\s+/g, '')}`
  
  try {
    const cached = await redis?.get(cacheKey)
    if (cached) {
      console.log('Geocoding cache hit')
      return JSON.parse(cached)
    }
  } catch (e) {
    console.error('Redis error:', e)
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`
  
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
  const data = await response.json()
  
  if (data.status !== 'OK' || !data.results.length) {
    throw new Error(`Geocoding failed: ${data.status}`)
  }
  
  const { lat, lng } = data.results[0].geometry.location
  const result = { lat, lng }
  
  try {
    await redis?.setex(cacheKey, 30 * 24 * 60 * 60, JSON.stringify(result))
  } catch (e) {
    console.error('Redis cache error:', e)
  }
  
  return result
}
