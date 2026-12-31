'use client'
import React, { useEffect, useState, useCallback } from "react";
import { assets, productsDummyData } from "@/assets/assets";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import Footer from "@/components/seller/Footer";
import Loading from "@/components/Loading";
import MobileProductModal from "@/components/seller/MobileProductModal";
import DeleteConfirmModal from "@/components/seller/DeleteConfirmModal";
import ProductTooltip from "@/components/seller/ProductTooltip";
import axios from "axios";
import { toast } from "react-hot-toast";

// Custom hook for responsive detection
const useResponsive = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };

    // Initial check
    checkMobile();

    // Add event listener
    window.addEventListener('resize', checkMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
};

const ProductList = () => {
  const { router, getToken, user, currency } = useAppContext()
  const isMobile = useResponsive();

  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null) // Track which product is being deleted
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)
  const [showTooltip, setShowTooltip] = useState(false)
  const [tooltipContent, setTooltipContent] = useState('')
  const [clickedProduct, setClickedProduct] = useState(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  const fetchSellerProduct = async () => {
    try {
      const token = await getToken()

      const { data } = await axios.get('/api/product/seller-list', { headers: { Authorization: `Bearer ${token}` } })

      if (data.success) {
        setProducts(data.products)
        setFilteredProducts(data.products)
        setLoading(false)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleDeleteProduct = async (productId) => {
    const product = products.find(p => p._id === productId);
    setProductToDelete(productId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    try {
      setDeleting(productToDelete)
      const token = await getToken()

      const { data } = await axios.delete(`/api/product/delete?id=${productToDelete}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (data.success) {
        toast.success('Product deleted successfully')
        // Remove the deleted product from the state
        setProducts(prevProducts => prevProducts.filter(product => product._id !== productToDelete))
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error?.response?.data?.message || 'Failed to delete product')
    } finally {
      setDeleting(null)
      setIsDeleteModalOpen(false)
      setProductToDelete(null)
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false)
    setProductToDelete(null)
  };

  const handleMobileProductClick = (product) => {
    setSelectedProduct(product)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  const handleVisitProduct = (productId) => {
    router.push(`/product/${productId}`)
    handleCloseModal()
  }

  const handleUpdateProduct = (productId) => {
    router.push(`/seller/update-product/${productId}`)
    handleCloseModal()
  }

  const handleMobileDelete = (productId) => {
    handleDeleteProduct(productId)
    handleCloseModal()
  }

  const handleProductImageClick = (product) => {
    if (isMobile) {
      handleMobileProductClick(product)
    } else {
      router.push(`/seller/update-product/${product._id}`)
    }
  }

  // Modern click handling examples with React hooks
  const handleProductHover = useCallback((product, event) => {
    setClickedProduct(product)
    setTooltipContent(`Price: ${currency}${product.offerPrice} | Category: ${product.category}`)
    setTooltipPosition({ x: event.clientX, y: event.clientY })
    setShowTooltip(true)
  }, [currency])

  const handleProductLeave = useCallback(() => {
    setShowTooltip(false)
    setTooltipContent('')
    setClickedProduct(null)
  }, [])

  const handleProductRightClick = useCallback((product, event) => {
    event.preventDefault() // Prevent context menu
    toast.success(`Right clicked on: ${product.name}`)
    console.log('Modern React click handling:', { product, event })
  }, [])

  useEffect(() => {
    if (user) {
      fetchSellerProduct();
    }
  }, [])

  // Search functionality
  useEffect(() => {
    const filtered = products.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredProducts(filtered)
  }, [searchTerm, products])

  return (
    <div className="flex-1 h-screen overflow-scroll flex flex-col justify-between text-sm">
      {loading ? <Loading /> :
        <div className="w-full md:p-10 p-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-3">
            <h2 className="text-lg font-medium">All Product</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 w-full sm:w-64"
              />
              <span className="text-sm text-gray-600 text-center sm:text-left">
                Showing {filteredProducts.length} of {products.length} products
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
            <table className="table-fixed w-full overflow-hidden">
              <thead className="text-gray-900 text-sm text-left">
                <tr>
                  <th className="w-1/2 md:w-2/5 px-2 md:px-4 py-3 font-medium truncate">Product</th>
                  <th className="w-1/2 md:w-1/5 px-2 md:px-4 py-3 font-medium truncate max-sm:hidden">Category</th>
                  <th className="w-1/2 md:w-1/5 px-2 md:px-4 py-3 font-medium truncate max-sm:hidden">Stock</th>
                  <th className="w-1/2 md:w-1/5 px-2 md:px-4 py-3 font-medium truncate">Price</th>
                  <th className="w-full md:w-1/5 px-2 md:px-4 py-3 font-medium truncate max-sm:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm  text-gray-500">
                {filteredProducts.map((product, index) => (
                  <tr key={index} className="border-t border-gray-500/20">
                    <td className="md:px-4 px-2 py-3 flex items-center space-x-2 truncate">
                      <div
                        onClick={() => handleProductImageClick(product)}
                        className="bg-gray-500/10 rounded p-1 h-10 w-10 cursor-pointer sm:h-16 sm:w-16 overflow-hidden flex-shrink-0"
                      >
                        <Image
                          src={product.image[0]}
                          alt="product Image"
                          className="w-full h-full object-cover"
                          width={1280}
                          height={720}
                        />
                      </div>
                      <span
                        className="truncate flex-1 text-xs sm:text-sm cursor-pointer hover:text-rose-600 transition-colors"
                        onMouseEnter={(e) => handleProductHover(product, e)}
                        onMouseLeave={handleProductLeave}
                        onContextMenu={(e) => handleProductRightClick(product, e)}
                      >
                        {product.name}
                      </span>
                    </td>
                    <td className="px-2 md:px-4 py-3 hidden sm:table-cell truncate">{product.category}</td>
                    <td className="px-2 md:px-4 py-3 hidden sm:table-cell">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${product.stock === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {product.stock === false ? 'Out of stock' : 'In stock'}
                      </span>
                    </td>
                    <td className="px-2 md:px-4 py-3 text-xs sm:text-sm font-medium truncate">{currency}{product.offerPrice}</td>
                    <td className="px-2 md:px-4 py-3 hidden sm:table-cell">
                      <div className="flex items-center gap-2">
                        
                        <button
                          onClick={() => handleUpdateProduct(product._id)}
                          className="w-8 h-8 flex items-center justify-center border border-blue-500 text-blue-500 font-bold rounded-full hover:bg-blue-100 disabled:bg-white disabled:cursor-not-allowed transition-colors flex-shrink-0"
                        >
                          {/* edit */}
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        {/* Delete Button - Hidden on mobile */}
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          disabled={deleting === product._id}
                          className="w-8 h-8 flex items-center justify-center border border-red-500 text-red-500 font-bold rounded-full hover:bg-red-100 disabled:bg-white disabled:cursor-not-allowed transition-colors flex-shrink-0"
                        >
                          {deleting === product._id ? (
                            <div className="w-3.5 h-3.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      }

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        productName={products.find(p => p._id === productToDelete)?.name || 'this product'}
      />

      {/* Mobile Modal */}
      <MobileProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        currency={currency}
        onDelete={handleMobileDelete}
        onVisit={handleVisitProduct}
        onUpdate={handleUpdateProduct}
        deleting={deleting}
      />

      {/* Modern Tooltip */}
      <ProductTooltip
        show={showTooltip}
        content={tooltipContent}
        position={tooltipPosition}
      />

      <Footer />
    </div>
  );
};

export default ProductList;