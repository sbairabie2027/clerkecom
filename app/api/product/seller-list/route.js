import connectDb from '@/config/db'
import authSeller from '@/lib/authSeller'
import Product from '@/models/Product'
import { getAuth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'

// Route Segment Caching: the response is only rebuilt on demand when a
// product mutation calls revalidatePath(). Note that this handler remains
// request-scoped because it authenticates the seller before serving data.
export const revalidate = false


export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        const isSeller = await authSeller(userId)
        if (!isSeller) {
            return NextResponse.json({ success: false, message: 'not authorized' });
        }

        // The seller list currently returns the same dataset as the public
        // list (`Product.find({})`), so it can safely share the permanent
        // `all_products` cache. Authentication still runs first, so cached
        // data is never exposed to non-sellers.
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
            console.error('Seller product list cache read failed:', cacheError)
        }

        await connectDb()

        const products = await Product.find({}) //if you need see just your product add {userId}

        // Populate the same permanent cache used by the public list.
        // Intentionally no TTL: add/update/delete invalidate this key.
        try {
            const redis = getRedis()
            await redis.set('all_products', products)
        } catch (cacheError) {
            console.error('Seller product list cache write failed:', cacheError)
        }

        return NextResponse.json({ success: true, products })

    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}
