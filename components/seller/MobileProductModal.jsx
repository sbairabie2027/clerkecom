import React from "react";
import Image from "next/image";

const MobileProductModal = ({ product, isOpen, onClose, currency, onDelete, onVisit, onUpdate, deleting }) => {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white  w-full max-w-sm max-h-[90vh] overflow-y-auto">
        {/* Header with close button */}
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Product Details</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Product Content */}
        <div className="p-4 space-y-4">
          {/* Product Image */}
          <div className="flex justify-center">
            <div className="bg-gray-500/10  p-4 w-32 h-32 flex items-center justify-center overflow-hidden">
              <Image
                src={product.image[0]}
                alt="product Image"
                className="w-full h-full object-cover rounded"
                width={128}
                height={128}
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-500">Product Name</label>
              <p className="text-base text-gray-900 mt-1">{product.name}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">Category</label>
              <p className="text-base text-gray-900 mt-1">{product.category}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">Price</label>
              <p className="text-lg font-semibold text-gray-900 mt-1">{currency}{product.offerPrice}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">Stock</label>
              <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${product.stock === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {product.stock === false ? 'Out of stock' : 'In stock'}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 pt-2">
            {/* Update Button - Circular */}
            <button
              onClick={() => onUpdate(product._id)}
              className="w-12 h-12 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors flex items-center justify-center"
              title="Edit Product"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>

            {/* Visit Button - Circular */}
            <button
              onClick={() => onVisit(product._id)}
              className="w-12 h-12 bg-emerald-400 text-white rounded-full hover:bg-emerald-500 transition-colors flex items-center justify-center"
              title="Visit Product"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>

            {/* Delete Button - Circular with X */}
            <button
              onClick={() => onDelete(product._id)}
              disabled={deleting === product._id}
              className="w-12 h-12 border-2 border-red-500 text-red-500 rounded-full hover:bg-red-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              title="Delete Product"
            >
              {deleting === product._id ? (
                <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileProductModal;
