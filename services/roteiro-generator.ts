import { LatLng, Establishment, RoteiroItem } from '@/types'
import { getTimeEstimate, shouldAddMealBreak } from './time-allocation'
import { haversineDistance } from './cost-calculator'

// Algoritmo do Vizinho Mais Próximo (TSP simplificado)
export function generateRoute(
  establishments: Establishment[],
  startPoint: LatLng,
  maxDurationHours: number,
  startTime: Date
): RoteiroItem[] {
  const items: RoteiroItem[] = []
  const visited = new Set<string>()
  let currentLocation = startPoint
  let totalTime = 0
  let mealBreakAdded = false
  const maxDurationMinutes = maxDurationHours * 60

  // Enquanto houver tempo e estabelecimentos não visitados
  while (totalTime < maxDurationMinutes) {
    let nearest: Establishment | null = null
    let minDistance = Infinity

    // Encontrar o estabelecimento mais próximo não visitado
    for (const est of establishments) {
      if (visited.has(est.id)) continue

      const distance = haversineDistance(currentLocation, {
        lat: est.latitude,
        lng: est.longitude,
      })

      // Tempo gasto no local + tempo de deslocamento estimado (assumindo 5km/h a pC)
      const timeAtLocation = getTimeEstimate(est.category)
      const travelTime = (distance / 1000 / 5) * 60 // minutos
      const totalItemTime = timeAtLocation + travelTime

      if (totalTime + totalItemTime <= maxDurationMinutes && distance < minDistance) {
        minDistance = distance
        nearest = est
      }
    }

    if (!nearest) break

    // Adicionar ao roteiro
    const timeSpent = getTimeEstimate(nearest.category)
    items.push({
      id: `item-${items.length + 1}`,
      establishment_id: nearest.id,
      order: items.length + 1,
      time_spent_estimate: timeSpent,
      transport_mode: 'a_pe',
      estimated_cost: undefined, // Será calculado na Fase 2
    })

    // Atualizar estado
    visited.add(nearest.id)
    currentLocation = {
      lat: nearest.latitude,
      lng: nearest.longitude,
    }
    totalTime += timeSpent + (minDistance / 1000 / 5) * 60

    // Verificar se precisa adicionar pausa para refeição
    if (!mealBreakAdded && shouldAddMealBreak(startTime, totalTime)) {
      totalTime += 60 // Adiciona 1 hora de pausa para refeição
      mealBreakAdded = true
    }
  }

  return items
}
