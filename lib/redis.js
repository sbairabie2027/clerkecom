import { Redis } from '@upstash/redis'

let redisClient

/**
 * Returns a singleton Upstash Redis client.
 *
 * The client is created lazily so a missing/invalid Redis configuration can
 * never crash a route at import time. Callers handle Redis failures and fall
 * back to MongoDB, keeping the API available even during a Redis outage.
 */
export function getRedis() {
    if (redisClient) {
        return redisClient
    }

    const url = process.env.UPSTASH_REDIS_REST_URL
    const token = process.env.UPSTASH_REDIS_REST_TOKEN

    if (!url || !token) {
        throw new Error(
            'Upstash Redis is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.'
        )
    }

    redisClient = new Redis({ url, token })
    return redisClient
}

export default getRedis
