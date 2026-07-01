import { EstablishmentCategory } from '@/types'

// Tempos estimados por categoria (em minutos)
const TIME_ESTIMATES: Record<EstablishmentCategory, number> = {
  restaurante: 90,
  cafe: 45,
  bar: 120,
  museu: 120,
  parque: 120,
  ponto_turistico: 60,
  loja: 45,
  hotel: 0, // N/A, apenas destino final
  outro: 60,
}

export function getTimeEstimate(category: EstablishmentCategory): number {
  return TIME_ESTIMATES[category] || 60
}

export function shouldAddMealBreak(
  currentTime: Date,
  durationMinutes: number
): boolean {
  const hour = currentTime.getHours()
  const endHour = hour + durationMinutes / 60

  // Verifica se o roteiro cruza horário de almoço (12h-14h) ou jantar (19h-21h)
  const lunchBreak = (hour < 12 && endHour > 12) || (hour < 14 && endHour > 14)
  const dinnerBreak = (hour < 19 && endHour > 19) || (hour < 21 && endHour > 21)

  return lunchBreak || dinnerBreak
}
