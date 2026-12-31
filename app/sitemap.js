import axios from "axios";
import { CATEGORIES, categoryToSlug } from "@/config/categories";

export default async function sitemap() {
  const baseUrl = "https://sassi-shop.vercel.app";

  /* =========================
     1️ STATIC PAGES
  ========================= */
  const staticPages = [
    "",
    "/all-products",
    "/about-us",
    "/contact",
  ];

  /* =========================
     2️ DYNAMIC PRODUCTS
  ========================= */
  let products = [];

  try {
    const { data } = await axios.get(
      `${baseUrl}/api/product/list`,
      { timeout: 5000 }
    );

    if (data.success && Array.isArray(data.products)) {
      products = data.products.slice(0, 100); // Limit to 100 products
    }
  } catch (error) {
    console.error("Sitemap products error:", error.message);
    // Continue without products if API fails
  }

  /* =========================
     3️ RETURN SITEMAP
  ========================= */
  return [
    // Static pages
    ...staticPages.map((page) => ({
      url: `${baseUrl}${page}`,
      lastModified: new Date(),
    })),

    // Category pages
    ...CATEGORIES.map((category) => ({
      url: `${baseUrl}/all-products/${categoryToSlug(category)}`,
      lastModified: new Date(),
    })),

    // Product pages
    ...products.map((product) => ({
      url: `${baseUrl}/product/${product._id}`,
      lastModified: product.updatedAt
        ? new Date(product.updatedAt)
        : new Date(),
    })),
  ];
}
