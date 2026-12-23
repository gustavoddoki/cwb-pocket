import { prisma } from '../lib/prisma.ts'
import { CURITIBA } from '../lib/curitiba.ts'

import { establishments } from '../lib/seed-places.ts'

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
