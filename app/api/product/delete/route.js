// app/api/product/delete/route.js

import { v2 as cloudinary } from "cloudinary";
import { getAuth } from '@clerk/nextjs/server'
import authSeller from "@/lib/authSeller";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectDb from "@/config/db";
import Product from "@/models/Product";
import { getRedis } from "@/lib/redis";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

export async function DELETE(request) {
    try {
        const { userId } = getAuth(request)

        const isSeller = await authSeller(userId)

        if (!isSeller) {
            return NextResponse.json({ success: false, message: 'not authorized' })
        }

        const { searchParams } = new URL(request.url)
        const productId = searchParams.get('id')

        if (!productId) {
            return NextResponse.json({ success: false, message: 'Product ID is required' })
        }

        await connectDb()

        
        const product = await Product.findOne({ _id: productId }) //if you need to delete just your product add , {userId}

        if (!product) {
            return NextResponse.json({ success: false, message: 'Product not found or unauthorized' })
        }

        // Delete images from Cloudinary
        if (product.image && product.image.length > 0) {
            const deletePromises = product.image.map(async (imageUrl) => {
                try {
                    // Extract public_id from Cloudinary URL
                    const publicId = imageUrl.split('/').pop().split('.')[0]
                    return await cloudinary.uploader.destroy(publicId)
                } catch (error) {
                    console.error('Error deleting image from Cloudinary:', error)
                    // Continue with product deletion even if image deletion fails
                }
            })
            
            await Promise.all(deletePromises)
        }

        // Delete the product from database
        await Product.findByIdAndDelete(productId) //if you need to delete just your product add , {userId}

        // Invalidate the permanent product-list cache right after a
        // successful delete. A cache failure must not fail the mutation.
        try {
            const redis = getRedis()
            await redis.del('all_products')
        } catch (cacheError) {
            console.error('Product cache invalidation failed after delete:', cacheError)
        }

        // Purge the CDN/route cache so the next request rebuilds the product
        // lists from MongoDB instead of serving the previous static response.
        revalidatePath('/api/product/list')
        revalidatePath('/api/product/seller-list')

        return NextResponse.json({ 
            success: true, 
            message: 'Product deleted successfully' 
        })

    } catch (error) {
        console.error('Delete product error:', error)
        return NextResponse.json({ 
            success: false, 
            message: error.message || 'Failed to delete product' 
        })
    }
}