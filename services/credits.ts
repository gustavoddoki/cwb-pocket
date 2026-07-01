import { prisma } from '@/lib/prisma'

const CREDIT_PACKAGES = {
  starter: { credits: 10, price: 9.90 },
  explorer: { credits: 50, price: 39.90 },
  vip: { credits: 200, price: 99.90 },
}

export async function getCreditBalance(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits_balance: true },
  })

  return user?.credits_balance || 0
}

export async function addCredits(
  userId: string,
  amount: number,
  description: string = 'Compra de créditos'
): Promise<void> {
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { credits_balance: { increment: amount } },
    }),
    prisma.creditTransaction.create({
      data: {
        user_id: userId,
        amount,
        transaction_type: 'purchase',
        description,
      },
    }),
  ])
}

export async function useCredits(
  userId: string,
  amount: number,
  description: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits_balance: true },
  })

  if (!user || user.credits_balance < amount) {
    return false // Saldo insuficiente
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { credits_balance: { decrement: amount } },
    }),
    prisma.creditTransaction.create({
      data: {
        user_id: userId,
        amount: -amount,
        transaction_type: 'usage',
        description,
      },
    }),
  ])

  return true
}

export { CREDIT_PACKAGES }
