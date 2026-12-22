import type { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma.ts'
import { CURITIBA } from '../lib/curitiba.ts'

// Coordinates are approximate planning points. See MVP.md for venue sources.
const establishments = [
  {
    name: 'Jardim Botânico de Curitiba',
    category: 'park',
    address: 'Rua Engenheiro Ostoja Roguski, 350, Curitiba',
    region: 'Jardim Botânico',
    latitude: -25.4420,
    longitude: -49.2380,
    description: 'Jardins geométricos e percursos ao ar livre em torno da estufa.',
  },
  {
    name: 'Museu Oscar Niemeyer',
    category: 'museum',
    address: 'Rua Marechal Hermes, 999, Curitiba',
    region: 'Centro Cívico',
    latitude: -25.4103,
    longitude: -49.2675,
    description: 'Museu de arte, design e arquitetura conhecido pelo edifício em forma de olho.',
  },
  {
    name: 'Parque Tanguá',
    category: 'park',
    address: 'Rua Oswaldo Maciel, 97, Curitiba',
    region: 'Pilarzinho',
    latitude: -25.3765,
    longitude: -49.2821,
    description: 'Parque em antigas pedreiras, com jardins, mirante e lagos.',
  },
  {
    name: 'Ópera de Arame',
    category: 'landmark',
    address: 'Rua João Gava, 920, Curitiba',
    region: 'Abranches',
    latitude: -25.3846,
    longitude: -49.2761,
    description: 'Teatro de estrutura tubular no Parque Jaime Lerner.',
  },
  {
    name: 'Passeio Público',
    category: 'park',
    address: 'Rua Luiz Leão, Curitiba',
    region: 'Centro',
    latitude: -25.4246,
    longitude: -49.2676,
    description: 'Parque central com alamedas e lagos para um passeio a pé.',
  },
  {
    name: 'Mercado Municipal de Curitiba',
    category: 'shop',
    address: 'Avenida Sete de Setembro, 1865, Curitiba',
    region: 'Centro',
    latitude: -25.4334,
    longitude: -49.2566,
    description: 'Mercado com bancas de ingredientes, empórios e praça de alimentação.',
  },
  {
    name: 'Café do Paço',
    category: 'cafe',
    address: 'Praça Generoso Marques, 189, Curitiba',
    region: 'Centro',
    latitude: -25.4302,
    longitude: -49.2700,
    description: 'Café no Paço da Liberdade, no centro histórico.',
  },
] satisfies Prisma.EstablishmentCreateManyInput[]

async function main() {
  const result = await prisma.establishment.createMany({
    data: establishments.map((establishment) => ({ ...establishment, city: CURITIBA, is_approved: true })),
    skipDuplicates: true,
  })
  console.log(`Added ${result.count} Curitiba establishments.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
