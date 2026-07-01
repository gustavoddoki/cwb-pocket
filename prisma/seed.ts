import { prisma } from '../lib/prisma'
import { EstablishmentCategory } from '@prisma/client'

const establishments = [
  {
    name: 'Museu do Amanhã',
    category: 'museu' as EstablishmentCategory,
    address: 'Praça Mauá, 1 - Centro, Rio de Janeiro',
    latitude: -22.8958,
    longitude: -43.1804,
    description: 'Museu de ciências com exposições interativas sobre sustentabilidade e futuro.',
    photos: ['https://example.com/museu-amanna.jpg'],
    opening_hours: {
      ter: { open: '10:00', close: '18:00' },
      qua: { open: '10:00', close: '18:00' },
      qui: { open: '10:00', close: '18:00' },
      sex: { open: '10:00', close: '18:00' },
      sab: { open: '10:00', close: '18:00' },
      dom: { open: '10:00', close: '18:00' },
    },
    region: 'Centro',
    average_price_range: 3,
  },
  {
    name: 'Cristo Redentor',
    category: 'ponto_turistico' as EstablishmentCategory,
    address: 'Parque Nacional da Tijuca - Alto da Boa Vista, Rio de Janeiro',
    latitude: -22.9519,
    longitude: -43.2105,
    description: 'Ícone do Rio de Janeiro, estátua de Jesus Cristo no topo do Morro do Corcovado.',
    photos: ['https://example.com/cristo.jpg'],
    opening_hours: {
      seg: { open: '08:00', close: '19:00' },
      ter: { open: '08:00', close: '19:00' },
      qua: { open: '08:00', close: '19:00' },
      qui: { open: '08:00', close: '19:00' },
      sex: { open: '08:00', close: '19:00' },
      sab: { open: '08:00', close: '19:00' },
      dom: { open: '08:00', close: '19:00' },
    },
    region: 'Santa Teresa',
    average_price_range: 2,
  },
  {
    name: 'Aprazível',
    category: 'restaurante' as EstablishmentCategory,
    address: 'Rua Aprazível, 62 - Santa Teresa, Rio de Janeiro',
    latitude: -22.9297,
    longitude: -43.1754,
    description: 'Restaurante com vista panorâmica e cozinha brasileira contemporânea.',
    photos: ['https://example.com/aprazivel.jpg'],
    opening_hours: {
      qua: { open: '12:00', close: '23:00' },
      qui: { open: '12:00', close: '23:00' },
      sex: { open: '12:00', close: '23:00' },
      sab: { open: '12:00', close: '23:00' },
      dom: { open: '12:00', close: '23:00' },
    },
    region: 'Santa Teresa',
    average_price_range: 4,
    cuisine_type: 'Brasileira Contemporânea',
  },
  {
    name: 'Confeitaria Colombo',
    category: 'cafe' as EstablishmentCategory,
    address: 'Rua Gonçalves Dias, 32 - Centro, Rio de Janeiro',
    latitude: -22.9073,
    longitude: -43.1793,
    description: 'Histórica confeitaria com decoração belle époque, famosa por seus doces.',
    photos: ['https://example.com/colombo.jpg'],
    opening_hours: {
      seg: { open: '09:00', close: '19:00' },
      ter: { open: '09:00', close: '19:00' },
      qua: { open: '09:00', close: '19:00' },
      qui: { open: '09:00', close: '19:00' },
      sex: { open: '09:00', close: '19:00' },
      sab: { open: '09:00', close: '19:00' },
    },
    region: 'Centro',
    average_price_range: 3,
  },
  {
    name: 'Jardim Botânico',
    category: 'parque' as EstablishmentCategory,
    address: 'Rua Jardim Botânico, 1008 - Jardim Botânico, Rio de Janeiro',
    latitude: -22.9688,
    longitude: -43.2243,
    description: 'Jardim botânico com mais de 6.500 espécies de plantas, incluindo palmeiras imperiais.',
    photos: ['https://example.com/jardim-botanico.jpg'],
    opening_hours: {
      seg: { open: '08:00', close: '17:00' },
      ter: { open: '08:00', close: '17:00' },
      qua: { open: '08:00', close: '17:00' },
      qui: { open: '08:00', close: '17:00' },
      sex: { open: '08:00', close: '17:00' },
      sab: { open: '08:00', close: '17:00' },
      dom: { open: '08:00', close: '17:00' },
    },
    region: 'Jardim Botânico',
    average_price_range: 2,
  },
]

async function main() {
  console.log('Iniciando seed de estabelecimentos...')

  for (const establishment of establishments) {
    const existing = await prisma.establishment.findUnique({
      where: { name: establishment.name },
    })

    if (!existing) {
      await prisma.establishment.create({
        data: { ...establishment, is_approved: true },
      })
    } else if (!existing.is_approved) {
      await prisma.establishment.update({
        where: { id: existing.id },
        data: { is_approved: true },
      })
    }
  }

  console.log('Seed concluído com sucesso!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
