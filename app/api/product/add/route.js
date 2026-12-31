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
export async function POST(request) {
    try {

        const { userId } = getAuth(request)

        const isSeller = await authSeller(userId)

        if (!isSeller) {
            return NextResponse.json({ success: false, message: 'not authorized' })

        }
        const formData = await request.formData()

        const name = formData.get('name');
        const description = formData.get('description');
        const category = formData.get('category');
        const price = formData.get('price');
        const offerPrice = formData.get('offerPrice');
        const stock = formData.get('stock');
        const flavors = JSON.parse(formData.get('flavors') || '[]');

        const files = formData.getAll('images');

        if (!files || files.length === 0) {
            return NextResponse.json({ success: false, message: 'no file uploaded' })
        }

        const result = await Promise.all(
            files.map(async (file) => {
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

        const image = result.map(result => result.secure_url)

        await connectDb()
        const newProduct = await Product.create({
            userId,
            name,
            description,
            category,
            price: Number(price),
            offerPrice: Number(offerPrice),
            image,
            stock: stock !== 'false',
            flavors,
            date: Date.now()
        })

        // Flush the permanent product-list cache so the new product is
        // visible immediately. A cache failure must not fail the mutation.
        try {
            const redis = getRedis()
            await redis.del('all_products')
        } catch (cacheError) {
            console.error('Product cache invalidation failed after create:', cacheError)
        }

        // Purge the CDN/route cache so the next request rebuilds the product
        // lists from MongoDB instead of serving the previous static response.
        revalidatePath('/api/product/list')
        revalidatePath('/api/product/seller-list')

        return NextResponse.json({ success: true, message: 'Upload succeful', newProduct })

    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })

    }

}