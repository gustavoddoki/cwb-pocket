// Coordenadas geográficas
export interface LatLng {
  lat: number
  lng: number
}

// Categorias de estabelecimento
export type EstablishmentCategory =
  | 'restaurante'
  | 'cafe'
  | 'bar'
  | 'museu'
  | 'parque'
  | 'ponto_turistico'
  | 'loja'
  | 'hotel'
  | 'outro'

// Horário de funcionamento
export interface OpeningHours {
  [day: string]: {
    open: string
    close: string
  }
}

// Estabelecimento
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

// Item de roteiro
export interface RoteiroItem {
  id: string
  establishment_id: string
  order: number
  time_spent_estimate: number // em minutos
  transport_mode?: 'carro' | 'a_pe' | 'transporte_publico'
  estimated_cost?: number
}

// Roteiro
export interface Roteiro {
  id: string
  user_id: string
  title: string
  duration: number // em horas
  start_location: {
    lat: number
    lng: number
    address: string
  }
  items: RoteiroItem[]
  is_public: boolean
}

// Usuário
export interface User {
  id: string
  email: string
  full_name: string
  role: 'user' | 'admin' | 'partner'
  credits_balance: number
}

// Transação de crédito
export interface CreditTransaction {
  id: string
  user_id: string
  amount: number
  transaction_type: 'purchase' | 'usage' | 'refund' | 'bonus'
  description?: string
  created_at: Date
}
