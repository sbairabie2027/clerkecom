import mongoose from "mongoose";
import { CATEGORIES } from "@/config/categories";

const productSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    name: { type: String, required: true},
    description: { type: String, required: true},
    price: { type: Number, required: true},
    offerPrice: { type: Number, required: true},
    image: { type: Array, required: true},
    category: { type: String, required: true, enum: CATEGORIES},
    stock: { type: Boolean, default: true },
    flavors: { type: [String], default: [] },
    date: { type: Number, required: true},
})

const Product = mongoose.models.product || mongoose.model('product',productSchema)

export default Product