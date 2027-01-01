'use client'
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import Footer from "@/components/seller/Footer";
import Loading from "@/components/Loading";
import { CATEGORIES, DEFAULT_CATEGORY } from "@/config/categories";
import { FiUploadCloud, FiX } from "react-icons/fi";

const UpdateProduct = () => {
  const { getToken, fetchProductData } = useAppContext();
  const { id } = useParams();
  const router = useRouter();

  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [stock, setStock] = useState(true);
  const [flavors, setFlavors] = useState([]);
  const [newFlavor, setNewFlavor] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [productLoading, setProductLoading] = useState(true);

  const slotCount = Math.max(0, 4 - existingImages.length);

  useEffect(() => {
    const nextPreviews = newFiles.map((file) => (file ? URL.createObjectURL(file) : null));
    setNewPreviews(nextPreviews);
    return () => {
      nextPreviews.forEach((url) => url && URL.revokeObjectURL(url));
    };
  }, [newFiles]);

  const handleAddFlavor = () => {
    const value = newFlavor.trim();
    if (!value) return;
    if (!flavors.some((f) => f.toLowerCase() === value.toLowerCase())) {
      setFlavors((prev) => [...prev, value]);
    }
    setNewFlavor('');
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get(`/api/product/seller-list`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (data.success) {
          const product = data.products.find((p) => p._id === id);
          if (product) {
            setName(product.name);
            setDescription(product.description);
            setCategory(product.category);
            setPrice(product.price.toString());
            setOfferPrice(product.offerPrice.toString());
            setStock(product.stock !== false);
            setFlavors(Array.isArray(product.flavors) ? product.flavors : []);
            // filter(Boolean) retire les URLs vides
            setExistingImages(Array.isArray(product.image) ? product.image.filter(Boolean) : []);
          } else {
            toast.error('Product not found');
            router.push('/seller/product-list');
          }
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message);
      } finally {
        setProductLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, getToken, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('productId', id);
    formData.append('name', name);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('price', price);
    formData.append('offerPrice', offerPrice);
    formData.append('stock', String(stock));
    formData.append('flavors', JSON.stringify(flavors));
    formData.append('existingImages', JSON.stringify(existingImages));

    newFiles.filter(Boolean).forEach((file) => {
      formData.append('images', file);
    });

    try {
      const token = await getToken();
      const { data } = await axios.put('/api/product/update', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.success) {
        toast.success(data.message);
        await fetchProductData();
        router.push('/seller/product-list');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveExistingImage = (imageIndex) => {
    setExistingImages((prev) => prev.filter((_, index) => index !== imageIndex));
  };

  return (
    <div className="flex-1 min-w-0 min-h-screen flex flex-col justify-between overflow-x-hidden text-sm">
      {productLoading ? (
        <Loading />
      ) : (
        <form onSubmit={handleSubmit} className="w-full max-w-lg md:p-10 p-4 space-y-5">
          <div>
            <p className="text-base font-medium">Product Image</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2 max-w-sm">
              {existingImages.map((image, index) => (
                <div key={`existing-${index}`} className="relative w-20 h-20 sm:w-24 sm:h-24">
                  <Image
                    className="w-full h-full object-cover rounded border border-gray-200"
                    src={image}
                    alt="Existing product image"
                    width={100}
                    height={100}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingImage(index)}
                    aria-label="Remove image"
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <FiX size={12} aria-hidden="true" />
                  </button>
                </div>
              ))}

              {[...Array(slotCount)].map((_, index) => (
                <label key={`new-${index}`} htmlFor={`update-image-${index}`} className="block">
                  <input
                    type="file"
                    id={`update-image-${index}`}
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setNewFiles((prev) => {
                        const updated = [...prev];
                        updated[index] = file;
                        return updated;
                      });
                    }}
                  />
                  {newPreviews[index] ? (
                    <Image
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover cursor-pointer rounded border border-gray-200"
                      src={newPreviews[index]}
                      alt="New product image"
                      width={100}
                      height={100}
                      unoptimized
                    />
                  ) : (
                    <span className="w-20 h-20 sm:w-24 sm:h-24 flex flex-col items-center justify-center gap-1 cursor-pointer rounded border border-dashed border-gray-300 text-gray-400 hover:border-rose-500 hover:text-rose-500 transition">
                      <FiUploadCloud size={24} aria-hidden="true" />
                      <span className="text-xs">Upload</span>
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1 w-full max-w-md">
            <label className="text-base font-medium" htmlFor="product-name">
              Product Name
            </label>
            <input
              id="product-name"
              type="text"
              placeholder="Type here"
              className="w-full min-w-0 outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setName(e.target.value)}
              value={name}
              required
            />
          </div>

          <div className="flex flex-col gap-1 w-full max-w-md">
            <label className="text-base font-medium" htmlFor="product-description">
              Product Description
            </label>
            <textarea
              id="product-description"
              rows={4}
              className="w-full min-w-0 outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
              placeholder="Type here"
              onChange={(e) => setDescription(e.target.value)}
              value={description}
              required
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-md">
            <div className="flex flex-col gap-1 min-w-0">
              <label className="text-sm sm:text-base font-medium" htmlFor="category">
                Category
              </label>
              <select
                id="category"
                className="w-full min-w-0 outline-none md:py-2.5 py-2 px-2.5 rounded border border-gray-500/40 bg-white"
                onChange={(e) => setCategory(e.target.value)}
                value={category}
              >
                {category && !CATEGORIES.includes(category) && (
                  <option value={category}>{category}</option>
                )}
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <label className="text-sm sm:text-base font-medium" htmlFor="product-price">
                Price
              </label>
              <input
                id="product-price"
                type="number"
                placeholder="0"
                className="w-full min-w-0 outline-none md:py-2.5 py-2 px-2.5 rounded border border-gray-500/40"
                onChange={(e) => setPrice(e.target.value)}
                value={price}
                required
              />
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <label className="text-sm sm:text-base font-medium" htmlFor="offer-price">
                Offer
              </label>
              <input
                id="offer-price"
                type="number"
                placeholder="0"
                className="w-full min-w-0 outline-none md:py-2.5 py-2 px-2.5 rounded border border-gray-500/40"
                onChange={(e) => setOfferPrice(e.target.value)}
                value={offerPrice}
                required
              />
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <label className="text-sm sm:text-base font-medium" htmlFor="stock">
                Stock
              </label>
              <select
                id="stock"
                className="w-full min-w-0 outline-none md:py-2.5 py-2 px-2.5 rounded border border-gray-500/40 bg-white"
                onChange={(e) => setStock(e.target.value === 'true')}
                value={String(stock)}
              >
                <option value="true">En stock</option>
                <option value="false">Rupture de stock</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1 w-full max-w-md">
            <label className="text-base font-medium" htmlFor="new-flavor">
              Flavors (optional)
            </label>
            <div className="flex gap-2 min-w-0">
              <input
                id="new-flavor"
                type="text"
                placeholder="e.g. chocolat"
                className="flex-1 min-w-0 outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
                onChange={(e) => setNewFlavor(e.target.value)}
                value={newFlavor}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFlavor();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddFlavor}
                className="px-4 sm:px-5 py-2 bg-gray-800 text-white font-medium rounded shrink-0"
              >
                Add
              </button>
            </div>
            {flavors.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {flavors.map((flavor, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setFlavors((prev) => prev.filter((_, i) => i !== index))}
                    className="flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-sm hover:bg-rose-100"
                  >
                    {flavor} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => router.push('/seller/product-list')}
              className="w-full sm:w-auto px-8 py-2.5 border border-gray-300 text-gray-700 font-medium rounded hover:bg-gray-50"
            >
              CANCEL
            </button>
            <button
              type={loading ? "button" : "submit"}
              disabled={loading}
              className="w-full sm:w-auto px-8 py-2.5 bg-rose-600 text-white font-medium rounded disabled:opacity-60"
            >
              {loading ? "UPDATING..." : "UPDATE"}
            </button>
          </div>
        </form>
      )}
      <Footer />
    </div>
  );
};

export default UpdateProduct;