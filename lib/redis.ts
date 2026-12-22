import Redis from 'ioredis'

const REDIS_URL = process.env.REDIS_URL

export const redis = REDIS_URL ? new Redis(REDIS_URL, {
  lazyConnect: true,
  connectTimeout: 2000,
  maxRetriesPerRequest: 1,
  retryStrategy: (times) => {
    if (times > 1) return null
    const delay = Math.min(times * 50, 2000)
    return delay
  },
}) : null

redis?.on('error', (err) => {
  console.error('Redis Client Error', err)
})

export default redis
