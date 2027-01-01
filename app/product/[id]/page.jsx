"use client"
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import Image from "next/image";
import { useParams } from "next/navigation";
import Loading from "@/components/Loading";
import { useAppContext } from "@/context/AppContext";
import React from "react";
import { FiShoppingCart, FiZap } from "react-icons/fi";

const Product = () => {

    const { id } = useParams();
    const { products, router, addToCart, currency } = useAppContext()

    const [mainImage, setMainImage] = useState(null);
    const [productData, setProductData] = useState(null);
    const [selectedFlavor, setSelectedFlavor] = useState('');

    const hasFlavors = Array.isArray(productData?.flavors) && productData.flavors.length > 0;
    const flavorMissing = hasFlavors && !selectedFlavor;

    const priceNum = Number(productData?.price);
    const offerPriceNum = Number(productData?.offerPrice);
    const showStrikePrice =
        Number.isFinite(priceNum) &&
        priceNum > 0 &&
        Number.isFinite(offerPriceNum) &&
        priceNum > offerPriceNum;

    const handleBuyNow = () => {
        if (flavorMissing) return
        addToCart(productData._id, selectedFlavor || undefined);
        router.push('/cart')
    }
    const handleAddToCart = () => {
        if (flavorMissing) return
        addToCart(productData._id, selectedFlavor || undefined)
    }

    const fetchProductData = async () => {
        const product = products.find(product => product._id === id);
        setProductData(product);
        setSelectedFlavor('');
        setMainImage(null);
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchProductData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, products.length])

    return productData ? (<>
        <Navbar />
        <Breadcrumb productData={productData} />
        <div className="px-6 md:px-16 lg:px-32 pt-14 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="px-5 lg:px-16 xl:px-20 motion-preset-focus  motion-duration-2000">
                    <div className="overflow-hidden bg-gray-500/10 mb-4 aspect-square">
                        <Image
                            src={mainImage || productData.image[0]}
                            alt={productData.name || "Image du produit"}
                            className="w-full h-full object-cover mix-blend-multiply"
                            width={1280}
                            height={720}
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        {productData.image.map((image, index) => (
                            <div
                                key={index}
                                onClick={() => setMainImage(image)}
                                className="cursor-pointer overflow-hidden bg-gray-500/10 aspect-square"
                            >
                                <Image
                                    src={image}
                                    alt={`${productData.name} - image ${index + 1}`}
                                    className="w-full h-full object-cover mix-blend-multiply"
                                    width={1280}
                                    height={720}
                                />
                            </div>

                        ))}
                    </div>
                </div>

                <div className="flex flex-col">
                    <h1 className="text-3xl font-medium text-gray-800/90 mb-4 motion-preset-fade motion-duration-1500  ">
                        {productData.name}
                    </h1>
                    
                    <p className="text-gray-600 mt-3  motion-preset-fade  motion-duration-1500">
                        {productData.description}
                    </p>
     
                    <p className="text-3xl font-medium mt-6  motion-preset-fade  motion-duration-1500">
                        {currency}{productData.offerPrice}
                        {showStrikePrice && (
                            <span className="text-base font-normal text-gray-800/60 line-through ml-2">
                                {currency}{productData.price}
                            </span>
                        )}
                    </p>
                    {hasFlavors && (
                        <div className="mt-6 motion-preset-fade motion-duration-1500">
                            <p className="text-base font-medium text-gray-700 mb-2">Saveurs</p>
                            <div className="flex flex-wrap gap-2">
                                {productData.flavors.map((flavor, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setSelectedFlavor(flavor)}
                                        className={`px-4 py-2 rounded-full border text-sm transition ${
                                            selectedFlavor === flavor
                                                ? 'bg-rose-600 text-white border-rose-600'
                                                : 'bg-white text-gray-700 border-gray-300 hover:border-rose-500'
                                        }`}
                                    >
                                        {flavor}
                                    </button>
                                ))}
                            </div>
                            {flavorMissing && (
                                <p className="text-xs text-rose-600 mt-2">Veuillez choisir une saveur avant d&apos;ajouter au panier.</p>
                            )}
                        </div>
                    )}
                    <hr className="bg-gray-600 my-6" />
                    <div className="overflow-x-auto motion-preset-fade  motion-duration-2000">
                        <table className="table-auto border-collapse w-full max-w-72">
                            <tbody>
                                <tr>
                                    <td className="text-gray-600 font-medium">Catégorie</td>
                                    <td className="text-gray-800/50">
                                        {productData.category}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="text-gray-600 font-medium">Disponibilité</td>
                                    <td className={productData.stock === false ? "text-rose-600 font-medium" : "text-gray-800/50"}>
                                        {productData.stock === false ? 'Rupture de stock' : 'En stock'}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center mt-10 gap-4">
                        <button onClick={handleAddToCart} disabled={productData.stock === false || flavorMissing} className="w-full flex items-center justify-center gap-2 py-3.5 bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed">
                            {/* <FiShoppingCart aria-hidden="true" /> */}
                            Ajouter au panier
                        </button>

                        <button onClick={handleBuyNow} disabled={productData.stock === false || flavorMissing} className="w-full flex items-center justify-center gap-2 py-3.5 bg-rose-500 text-white hover:bg-rose-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                            {/* <FiZap aria-hidden="true" /> */}
                            Acheter maintenant
                        </button>
                    </div>
                </div>
            </div>
            <div className="flex flex-col items-center">
                <div className="flex flex-col items-center mb-4 mt-16">
                    <p className="text-3xl font-medium">Produits <span className="font-medium text-rose-600">similaires</span></p>
                    <div className="w-28 h-0.5 bg-rose-600 mt-2"></div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6 pb-14 w-full">
                    {products.filter(p => p.category === productData.category && p._id !== productData._id).slice(0, 5).map((product, index) => <ProductCard key={index} product={product} />)}
                </div>
                <button onClick={() => { router.push('/all-products') }} className="px-8 py-2 mb-16 border rounded text-gray-500/70 hover:bg-slate-50/90 transition">
                    Voir plus
                </button>
            </div>
        </div>
        <Footer />
    </>
    ) : <Loading />
};

export default Product;