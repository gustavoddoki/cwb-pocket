export interface LatLng {
  lat: number
  lng: number
}

export type EstablishmentCategory =
  | 'restaurant'
  | 'cafe'
  | 'bar'
  | 'museum'
  | 'park'
  | 'landmark'
  | 'shop'
  | 'hotel'
  | 'other'

export interface OpeningHours {
  [day: string]: {
    open: string
    close: string
  }
}

export interface Establishment {
  id: string
  name: string
  category: EstablishmentCategory
  address: string
  latitude: number
  longitude: number
  description?: string
  photos: string[]
  opening_hours: OpeningHours
  is_active: boolean
  is_approved: boolean
  region?: string
  average_price_range?: number
  cuisine_type?: string
}

export interface ItineraryItem {
  id: string
  establishment_id: string
  order: number
  time_spent_estimate: number // Minutes
  transport_mode?: 'car' | 'walking' | 'public_transit'
  estimated_cost?: number
}

export interface Itinerary {
  id: string
  user_id: string
  title: string
  duration: number // Hours
  start_location: {
    lat: number
    lng: number
    address: string
  }
  items: ItineraryItem[]
  is_public: boolean
}

export interface User {
  id: string
  email: string
  full_name: string
  role: 'user' | 'admin' | 'partner'
  credits_balance: number
}

export interface CreditTransaction {
  id: string
  user_id: string
  amount: number
  transaction_type: 'purchase' | 'usage' | 'refund' | 'bonus'
  description?: string
  created_at: Date
}
