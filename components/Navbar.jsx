"use client";
import React from "react";
import { assets } from "@/assets/assets";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import Image from "next/image";

const Navbar = () => {
  const { router, getCartCount, isSeller } = useAppContext();
  const pathname = usePathname();
  const cartCount = getCartCount();
  const isHomePage = pathname === "/";

  return (
    <nav
      className={`flex items-center justify-between px-6 md:px-16 lg:px-32 py-3 h-14 text-gray-700 motion-preset-fade-lg motion-duration-1500 ${
        isHomePage ? "bg-[#E6E9F2]" : "border-b border-gray-300"
      }`}
    >
      <Image
        className="cursor-pointer w-28 md:w-32 transition motion-translate-y-in-50"
        onClick={() => router.push("/")}
        src={assets.logo}
        alt="Logo RS Wolf Nutrition"
      />
      <div className="flex items-center gap-4 lg:gap-8 max-md:hidden">
        <Link
          href="/"
          className="hover:text-gray-900 transition motion-translate-y-in-50"
        >
          Accueil
        </Link>
        <Link
          href="/all-products"
          className="hover:text-gray-900 transition motion-translate-y-in-75"
        >
          Boutique
        </Link>
        <Link
          href="/about-us"
          className="hover:text-gray-900 transition motion-translate-y-in-100"
        >
          À propos
        </Link>
        <Link
          href="/contact"
          className="hover:text-gray-900 transition motion-translate-y-in-150"
        >
          Contact
        </Link>
      </div>
      {isSeller && (
        <button
          onClick={() => router.push("/seller")}
          className="text-xs border px-4 py-1.5 rounded-full text-white bg-rose-600"
        >
          Espace Vendeur
        </button>
      )}

      <Link
        href="/cart"
        aria-label="Panier"
        className="relative p-1 transition hover:opacity-80 motion-translate-y-in-150"
      >
        <Image
          src={assets.cart_icon}
          alt="Panier"
          width={26}
          height={26}
          className="w-6 h-6"
        />
        {cartCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
            {cartCount}
          </span>
        )}
      </Link>
    </nav>
  );
};

export default Navbar;