'use client'
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import axios from "axios";
import toast from "react-hot-toast";
import Footer from "@/components/seller/Footer";
import { CATEGORIES, DEFAULT_CATEGORY } from "@/config/categories";
import { FiUploadCloud } from "react-icons/fi";

const AddProduct = () => {
  const { getToken, fetchProductData } = useAppContext();

  const [files, setFiles] = useState([null, null, null, null]);
  const [previews, setPreviews] = useState([null, null, null, null]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [stock, setStock] = useState(true);
  const [flavors, setFlavors] = useState([]);
  const [newFlavor, setNewFlavor] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const nextPreviews = files.map((file) => (file ? URL.createObjectURL(file) : null));
    setPreviews(nextPreviews);
    return () => {
      nextPreviews.forEach((url) => url && URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleAddFlavor = () => {
    const value = newFlavor.trim();
    if (!value) return;
    if (!flavors.some((f) => f.toLowerCase() === value.toLowerCase())) {
      setFlavors((prev) => [...prev, value]);
    }
    setNewFlavor('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('price', price);
    formData.append('offerPrice', offerPrice);
    formData.append('stock', String(stock));
    formData.append('flavors', JSON.stringify(flavors));

    files.filter(Boolean).forEach((file) => {
      formData.append('images', file);
    });

    try {
      const token = await getToken();
      const { data } = await axios.post('/api/product/add', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        toast.success(data.message);
        await fetchProductData();
        form.reset(); // vide les champs fichier
        setFiles([null, null, null, null]);
        setName('');
        setDescription('');
        setCategory(DEFAULT_CATEGORY);
        setPrice('');
        setOfferPrice('');
        setStock(true);
        setFlavors([]);
        setNewFlavor('');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 min-h-screen flex flex-col justify-between overflow-x-hidden">
      <form onSubmit={handleSubmit} className="w-full max-w-lg md:p-10 p-4 space-y-5">
        <div>
          <p className="text-base font-medium">Product Image</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2 max-w-sm">
            {[0, 1, 2, 3].map((index) => (
              <label key={index} htmlFor={`image${index}`} className="block">
                <input
                  type="file"
                  id={`image${index}`}
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setFiles((prev) => {
                      const updated = [...prev];
                      updated[index] = file;
                      return updated;
                    });
                  }}
                />
                {previews[index] ? (
                  <Image
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover cursor-pointer rounded border border-gray-200"
                    src={previews[index]}
                    alt={`Product image ${index + 1}`}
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

        <button
          type={loading ? "button" : "submit"}
          disabled={loading}
          className="w-full sm:w-auto px-8 py-2.5 bg-rose-600 text-white font-medium rounded disabled:opacity-60"
        >
          {loading ? "ADDING..." : "ADD"}
        </button>
      </form>
      <Footer />
    </div>
  );
};

export default AddProduct;