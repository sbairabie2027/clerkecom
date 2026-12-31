'use client'
import React, { useState } from 'react'
import { assets } from '@/assets/assets'
import Image from 'next/image';
import { useAppContext } from '@/context/AppContext';

const ProductCard = ({ product }) => {
    const { currency, decreaseQuantity, router, addToCart } = useAppContext()
    const [show,setShow] = useState(false)



    const hasFlavors = Array.isArray(product.flavors) && product.flavors.length > 0

    const goToProduct = () => {
        router.push('/product/' + product._id)
        scrollTo(0, 0)
    }

    const handleBuyNow = () => {
        if (hasFlavors) {
            goToProduct()
            return
        }
        addToCart(product._id);
        router.push('/cart')
    }
    const handleFavorite = () => {
        if (hasFlavors) {
            goToProduct()
            return
        }
        addToCart(product._id);
    }
    const handleremove = () => {
        decreaseQuantity(product._id);
    }
    return (
        <div
            className="flex flex-col items-start gap-0.5 max-w-[200px] w-full motion-preset-focus   "
        >
            <div

                className="cursor-pointer overflow-hidden group relative bg-gray-500/10 w-full aspect-square flex items-center justify-center">
                <Image
                    onClick={goToProduct}
                    src={product.image[0]}
                    alt={product.name}
                    className="group-hover:scale-95 transition object-cover w-full h-full"
                    width={800}
                    height={800}
                />
                {product.stock === false && (
                    <span className="absolute top-2 left-2 z-10 bg-rose-600 text-white text-[10px] font-semibold px-2 py-1 rounded">
                        Out of stock
                    </span>
                )}
                <div className="absolute  flex gap-1 bg-slate-300 shadow-inner shadow-slate-500  p-1 rounded-full top-2 right-2 ">
                    
                    {
                        show && product.stock !== false &&
                        <>
                        <button onClick={handleremove} className="space-x-3 bg-white p-2 rounded-full shadow-md active:scale-125 active:bg-slate-200 hover:bg-slate-50  duration-100 ">
                        <div className='w-2 h-2 text-xs flex items-center justify-center'>-</div>
                    </button>
                    

                    <button onClick={handleFavorite} className="space-x-3 bg-white p-2 rounded-full shadow-md active:scale-125 active:bg-slate-200 hover:bg-slate-50  duration-100 ">
                        <div className='w-2 h-2 text-xs flex items-center justify-center'>+</div>
                    </button>
                        </>
                    }
                    <button onClick={() => setShow(!show)} className={`space-x-3  p-2  rounded-full   duration-500 ${show ? " rotate-45 text-white active:scale-125 bg-black  " : "rotate-0 text-white active:scale-125 bg-black "} `}>
                        <div className={`w-2 h-2 text-xs flex items-center justify-center duration-500 ${show ? "rotate-180" : "rotate-0"}`} >+</div>
                        
                    </button>
                </div>
            </div>

            <p className="md:text-base font-medium pt-2 w-full truncate">{product.name}</p>
            <p className="w-full text-xs text-gray-500/70 max-sm:hidden truncate">{product.description}</p>
           
            <div className="flex items-end justify-between w-full mt-1">
                <p className="text-base font-medium">{currency}{product.offerPrice}</p>
                <button
                    onClick={handleBuyNow}
                    disabled={product.stock === false}
                    className=" max-sm:hidden px-4 py-1.5 text-gray-500 border border-gray-500/20 rounded-full text-xs hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed">
                    Buy now
                </button>

            </div>
        </div>
    )
}

export default ProductCard