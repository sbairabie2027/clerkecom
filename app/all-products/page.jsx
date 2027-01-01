'use client'
import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAppContext } from "@/context/AppContext";
import CategoriesNav from "@/components/CategoriesNav";
import Loading from "@/components/Loading";
import { CATEGORIES } from "@/config/categories";

const AllProducts = () => {
  const { products, loading } = useAppContext();
  const [search, setSearch] = useState("");

  // Filtrer les produits par recherche
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-start px-6 md:px-16 lg:px-32">
        <div className="flex flex-col items-end pt-12">
          <p className="text-2xl font-medium capitalize motion-preset-slide-left motion-duration-2000">
            Tous les produits
          </p>
          <div className="w-16 h-0.5 bg-rose-600 rounded-full"></div>
        </div>

        {/* Champ de recherche */}
        <input
          type="text"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-6 w-full md:w-1/3 border px-4 py-2 outline-none focus:ring-2 focus:ring-rose-500"
        />

        {/* CategoriesNav */}
        <CategoriesNav categories={CATEGORIES} />

        {
          loading ? (
            <div className="w-full py-20 flex justify-center">
              <Loading />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-12 pb-14 w-full">
              {filteredProducts.map((product, index) => (
                <ProductCard key={index} product={product} />
              ))}
            </div>
          )
        }
      </div>

      <Footer />
    </>
  );
};

export default AllProducts;