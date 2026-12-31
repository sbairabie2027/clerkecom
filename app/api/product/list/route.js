import connectDb from '@/config/db'
import Product from '@/models/Product'
import { getRedis } from '@/lib/redis'
import { NextResponse } from 'next/server'

// Route Segment Caching: cache the GET response at the edge indefinitely.
// There is no time-based expiry; the cache is purged on demand by the
// add/update/delete handlers via revalidatePath().
export const dynamic = 'force-static'
export const revalidate = false


export async function GET(request) {
    try {

        // 1. Serve the permanently cached product list when it exists.
        //    A Redis failure must never take down the endpoint, so any cache
        //    error simply falls through to MongoDB.
        try {
            const redis = getRedis()
            const cachedProducts = await redis.get('all_products')

            if (cachedProducts != null) {
                return NextResponse.json(
                    { success: true, products: cachedProducts },
                    { status: 200 }
                )
            }
        } catch (cacheError) {
            console.error('Product list cache read failed:', cacheError)
        }

        // 2. Cache miss: query MongoDB.
        await connectDb()

        const products = await Product.find({})

        // 3. Store the result PERMANENTLY.
        //    Intentionally no `ex`/`px`/TTL: this key must never expire on its
        //    own. It is only removed by the add/update/delete routes.
        try {
            const redis = getRedis()
            await redis.set('all_products', products)
        } catch (cacheError) {
            console.error('Product list cache write failed:', cacheError)
        }

        return NextResponse.json({ success: true, products })

    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}
