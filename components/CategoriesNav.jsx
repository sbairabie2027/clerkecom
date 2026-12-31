"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { categoryToSlug } from "@/config/categories";

const CategoriesNav = ({ categories }) => {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-3 mt-6">
      {/* All button */}
      <Link
        href="/all-products"
        className={`px-4 py-2 rounded-full active:scale-90 duration-300 transition text-sm ${
          pathname === "/all-products"
            ? "bg-gray-50 border"
            : "bg-white border hover:bg-gray-50"
        }`}
      >
        All
      </Link>

      {/* Dynamic categories */}
      {categories.map((categorie, index) => {
        const categoriePath = `/all-products/${categoryToSlug(categorie)}`;
        return (
          <Link
            key={index}
            href={categoriePath}
            className={`px-4 py-2 rounded-full active:scale-90 duration-300 text-sm transition ${
              pathname === categoriePath
                ? "bg-gray-50 border"
                : "bg-white border hover:bg-gray-50 "
            }`}
          >
            {categorie}
          </Link>
        );
      })}
    </div>
  );
};

export default CategoriesNav;
