'use client'
import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppContext } from "@/context/AppContext";
import { useParams } from "next/navigation";
import CategoriesNav from "@/components/CategoriesNav";
import Loading from "@/components/Loading";
import { CATEGORIES, categoryFromSlug } from "@/config/categories";

const CategoryProducts = () => {
  const { products, loading } = useAppContext();
  const { category } = useParams();
  const [search, setSearch] = useState("");

  const categoryName = categoryFromSlug(category);

  const filteredProducts = products.filter(product =>
    product.category?.toLowerCase() === categoryName.toLowerCase() &&
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-start px-6 md:px-16 lg:px-32">
        <div className="flex flex-col items-end pt-12">
<p className="text-2xl font-medium motion-preset-slide-left  motion-duration-2000">{categoryName} products</p>
          <div className="w-16 h-0.5 bg-rose-600 rounded-full"></div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder={`Rechercher dans ${categoryName}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-6 w-full md:w-1/3 border  px-4 py-2 outline-none focus:ring-2 focus:ring-rose-500"
        />

        <CategoriesNav categories={CATEGORIES} />

        {
          loading ? (
            <div className="w-full py-20 flex justify-center">
              <Loading />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-12 pb-14 w-full">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product, index) => (
                  <ProductCard key={index} product={product} />
                ))
              ) : (
                <p className="text-gray-500 col-span-full text-center text-lg py-10">
                  No products found.
                </p>
              )}
            </div>
          )
        }
      </div>

      <Footer />
    </>
  );
};

export default CategoryProducts;
