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

export async function PUT(request) {
    try {
        const { userId } = getAuth(request)

        const isSeller = await authSeller(userId)

        if (!isSeller) {
            return NextResponse.json({ success: false, message: 'not authorized' })
        }

        const formData = await request.formData()

        const productId = formData.get('productId');
        const name = formData.get('name');
        const description = formData.get('description');
        const category = formData.get('category');
        const price = formData.get('price');
        const offerPrice = formData.get('offerPrice');
        const stock = formData.get('stock');
        const flavors = JSON.parse(formData.get('flavors') || '[]');
        const existingImages = JSON.parse(formData.get('existingImages') || '[]');
        const files = formData.getAll('images');

        if (!productId) {
            return NextResponse.json({ success: false, message: 'Product ID is required' })
        }

        await connectDb()

        // Find the existing product
        const existingProduct = await Product.findOne({ _id: productId }) //if you need to update just your product add , {userId}
        
        if (!existingProduct) {
            return NextResponse.json({ success: false, message: 'Product not found or unauthorized' })
        }

        // Handle image updates
        let newImages = [...existingImages];
        
        // Delete images that are not in the existingImages array anymore
        const imagesToDelete = existingProduct.image.filter(img => !existingImages.includes(img));
        
        if (imagesToDelete.length > 0) {
            const deletePromises = imagesToDelete.map(async (imageUrl) => {
                try {
                    // Extract public_id from Cloudinary URL
                    const publicId = imageUrl.split('/').pop().split('.')[0]
                    return await cloudinary.uploader.destroy(publicId)
                } catch (error) {
                    console.error('Error deleting image from Cloudinary:', error)
                    // Continue even if image deletion fails
                }
            })
            
            await Promise.all(deletePromises)
        }

        // Upload new images if any
        if (files && files.length > 0) {
            const uploadResult = await Promise.all(
                files.filter(file => file && file.size > 0).map(async (file) => {
                    const arrayBuffer = await file.arrayBuffer()
                    const buffer = Buffer.from(arrayBuffer)
                    return new Promise((resolve, reject) => {
                        const stream = cloudinary.uploader.upload_stream(
                            { resource_type: "auto" },
                            (error, result) => {
                                if (error) {
                                    reject(error)
                                } else {
                                    resolve(result)
                                }
                            }
                        )
                        stream.end(buffer)
                    })
                })
            )

            const uploadedImages = uploadResult.map(result => result.secure_url)
            newImages = [...newImages, ...uploadedImages]
        }

        // Update the product
        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            {
                name,
                description,
                category,
                price: Number(price),
                offerPrice: Number(offerPrice),
                image: newImages,
                stock: stock === null ? existingProduct.stock !== false : stock !== 'false',
                flavors,
                date: Date.now()
            },
            { new: true }
        )

        // Invalidate the permanent product-list cache right after a
        // successful update. A cache failure must not fail the mutation.
        try {
            const redis = getRedis()
            await redis.del('all_products')
        } catch (cacheError) {
            console.error('Product cache invalidation failed after update:', cacheError)
        }

        // Purge the CDN/route cache so the next request rebuilds the product
        // lists from MongoDB instead of serving the previous static response.
        revalidatePath('/api/product/list')
        revalidatePath('/api/product/seller-list')

        return NextResponse.json({ success: true, message: 'Product updated successfully', updatedProduct })

    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}
