'use client'
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { assets } from '@/assets/assets'
import { categoryToSlug } from '@/config/categories'

const Breadcrumb = ({ productData}) => {
  return (
    <div className="mt-3 ml-[10%] absolute max-w-[80%]">
      <ul className="flex gap-1 pl-1 text-xs group sm:gap-4 text-gray-500">
        <Image
          className="group-hover:-translate-x-1 transition flex-shrink-0"
          src={assets.arrow_right_icon_colored}
          alt="arrow_right_icon_colored"
        />
        <li className="hover:text-gray-400 flex-shrink-0">
          <Link href={'/'} >
            Accueil 
          </Link>
        </li>
        <span className="flex-shrink-0">/</span>
        
        <li className="hover:text-gray-400 flex-shrink-0">
          <Link href={'/all-products'}>
            product 
          </Link>
        </li>
        <span className="flex-shrink-0">/</span>

        <li className="hover:text-gray-400 truncate max-w-[120px] sm:max-w-[200px]">
          <Link href={`/all-products/${categoryToSlug(productData.category)}`}>
            {productData.category} 
          </Link>
        </li>
        <span className="flex-shrink-0">/</span>

        <li className="text-rose-500 truncate max-w-[150px] sm:max-w-[300px]">
          {productData.name}
        </li>
      </ul>
    </div>
  )
}

export default Breadcrumb
