'use client'
import React, { useState } from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import axios from "axios";
import toast from "react-hot-toast";
import Footer from "@/components/seller/Footer";
import { CATEGORIES, DEFAULT_CATEGORY } from "@/config/categories";

const AddProduct = () => {
  const { getToken, fetchProductData } = useAppContext()

  const [files, setFiles] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [price, setPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [stock, setStock] = useState(true);
  const [flavors, setFlavors] = useState([]);
  const [newFlavor, setNewFlavor] = useState('');
  const [loading,setLoading] = useState(false)

  const handleAddFlavor = () => {
    const value = newFlavor.trim()
    if (!value) return
    if (!flavors.some(f => f.toLowerCase() === value.toLowerCase())) {
      setFlavors(prev => [...prev, value])
    }
    setNewFlavor('')
  }

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();

    const formData = new FormData()

    formData.append('name', name)
    formData.append('description', description)
    formData.append('category', category)
    formData.append('price', price)
    formData.append('offerPrice', offerPrice)
    formData.append('stock', String(stock))
    formData.append('flavors', JSON.stringify(flavors))

    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i])
    }
    try {
      const token = await getToken()
      const { data } = await axios.post('/api/product/add', formData, {headers:{ Authorization: ` Bearer ${token}`}})

      if (data.success) {
        
        toast.success(data.message)
        await fetchProductData()
        setFiles([]);
        setName('');
        setDescription('');
        setCategory(DEFAULT_CATEGORY);
        setPrice('');
        setOfferPrice('');
        setStock(true);
        setFlavors([]);
        setNewFlavor('');
      }else{
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    }
    finally{
      setLoading(false);
    }


  };

  return (
    <div className="flex-1 min-h-screen flex flex-col justify-between">
      <form onSubmit={handleSubmit} className="md:p-10 p-4 space-y-5 max-w-lg">
        <div>
          <p className="text-base font-medium">Product Image</p>
          <div className="flex flex-wrap items-center gap-3 mt-2">

            {[...Array(4)].map((_, index) => (
              <label key={index} htmlFor={`image${index}`}>
                <input onChange={(e) => {
                  const updatedFiles = [...files];
                  updatedFiles[index] = e.target.files[0];
                  setFiles(updatedFiles);
                }} type="file" id={`image${index}`} hidden />
                <Image
                  key={index}
                  className="max-w-24 cursor-pointer"
                  src={files[index] ? URL.createObjectURL(files[index]) : assets.upload_area}
                  alt=""
                  width={100}
                  height={100}
                />
              </label>
            ))}

          </div>
        </div>
        <div className="flex flex-col gap-1 max-w-md">
          <label className="text-base font-medium" htmlFor="product-name">
            Product Name
          </label>
          <input
            id="product-name"
            type="text"
            placeholder="Type here"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
            onChange={(e) => setName(e.target.value)}
            value={name}
            required
          />
        </div>
        <div className="flex flex-col gap-1 max-w-md">
          <label
            className="text-base font-medium"
            htmlFor="product-description"
          >
            Product Description
          </label>
          <textarea
            id="product-description"
            rows={4}
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
            placeholder="Type here"
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            required
          ></textarea>
        </div>
        <div className="flex items-center gap-5 flex-wrap">
          <div className="flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="product-price">
              Product Price
            </label>
            <input
              id="product-price"
              type="number"
              placeholder="0"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setPrice(e.target.value)}
              value={price}
              required
            />
          </div>
          <div className="flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="offer-price">
              Offer Price
            </label>
            <input
              id="offer-price"
              type="number"
              placeholder="0"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setOfferPrice(e.target.value)}
              value={offerPrice}
              required
            />
          </div>
          <div className="flex flex-col gap-1 w-32">
            <label className="text-base font-medium" htmlFor="stock">
              Stock
            </label>
            <select
              id="stock"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setStock(e.target.value === 'true')}
              value={String(stock)}
            >
              <option value="true">In stock</option>
              <option value="false">Out of stock</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-1 max-w-md">
          <label className="text-base font-medium" htmlFor="new-flavor">
            Flavors (optional)
          </label>
          <div className="flex gap-2">
            <input
              id="new-flavor"
              type="text"
              placeholder="e.g. chocolat"
              className="flex-1 outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setNewFlavor(e.target.value)}
              value={newFlavor}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddFlavor()
                }
              }}
            />
            <button type="button" onClick={handleAddFlavor} className="px-5 py-2 bg-gray-800 text-white font-medium rounded">
              Add
            </button>
          </div>
          {flavors.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {flavors.map((flavor, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => setFlavors(prev => prev.filter((_, i) => i !== index))}
                  className="flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-sm hover:bg-rose-100"
                >
                  {flavor} <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {
          loading ?
        <button type="button" className="px-8 py-2.5 bg-rose-600 text-white font-medium rounded">
          ADDING...
        </button> :
        <button type="submit" className="px-8 py-2.5 bg-rose-600 text-white font-medium rounded">
          ADD
        </button>
        }
      </form>
      <Footer />
      
    </div>
  );
};

export default AddProduct;