import { useAppContext, parseCartKey, getCartItemsSnapshot } from "@/context/AppContext";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { assets } from "@/assets/assets";

const DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/1588292140843147314/znFnHrV_GHSPmUThHEP65FlFy62vrqc6jobfMmdiCEXt1_rOZB1p2T0wkDpVsyHO1_a9'

// Bdl had l-ma3lomat b l-ma3lomat l7a9i9iya dyal l-bank
const BANK_NAME = 'Attijariwafa Bank';
const BANK_ACCOUNT_NAME = 'Sassi Shop';
const BANK_RIB = '007 780 0001234567890123 45';

const OrderSummary = () => {
  const { currency, router, getCartCount, getCartAmount, products, cartItems, setCartItems, addresses } = useAppContext()
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false)
  const [showPaymentOptions, setShowPaymentOptions] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState(null)
  const [receipt, setReceipt] = useState(null)
  
  const [receiptPreview, setReceiptPreview] = useState(null)

  const selectedAddress = addresses.find((address) => address._id === selectedAddressId) || addresses[0] || null

  const subtotal = getCartAmount()
  const tax = Math.floor(subtotal * 0.02)
  const total = subtotal + tax

  const handleAddressSelect = (address) => {
    setSelectedAddressId(address._id);
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    return () => {
      if (receiptPreview) URL.revokeObjectURL(receiptPreview)
    }
  }, [receiptPreview])

  const handlePlaceOrderClick = () => {
    if (!selectedAddress) {
      return toast.error('Please select an address')
    }

    if (getCartCount() === 0) {
      return toast.error('Cart is empty')
    }

    setShowPaymentOptions(true)
  }

  const handleReceiptChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      setReceipt(null)
      setReceiptPreview(null)
      return
    }

    if (!file.type.startsWith('image/')) {
      event.target.value = ''
      return toast.error('Please upload an image file')
    }

    if (file.size > 8 * 1024 * 1024) {
      event.target.value = ''
      return toast.error('The receipt image must be smaller than 8MB')
    }

    setReceipt(file)
    setReceiptPreview(URL.createObjectURL(file))
  }

  const resetPayment = () => {
    setPaymentMethod(null)
    setReceipt(null)
    setReceiptPreview(null)
  }

  const createOrder = async (method = 'cod') => {
    if (!selectedAddress) {
      return toast.error('Please select an address')
    }

    if (method === 'bank' && !receipt) {
      return toast.error('Please upload the transfer receipt')
    }

    // Cooldown dyal 1 seconde (1000 ms) bash yt-mne3 ghir double-click b l-ghalat
    const lastOrderTime = localStorage.getItem('lastOrderTime')
    const currentTime = Date.now()
    if (lastOrderTime && currentTime - parseInt(lastOrderTime) < 1000) {
      return toast.error("Please wait a moment before placing another order")
    }

    const freshCart = getCartItemsSnapshot()
    const renderedCart = cartItems || {}
    const currentCart = { ...renderedCart, ...freshCart }
    for (const cartKey of Object.keys(renderedCart)) {
      if (freshCart[cartKey] !== undefined) {
        currentCart[cartKey] = Math.max(renderedCart[cartKey], freshCart[cartKey])
      }
    }

    const cartItemsArray = Object.keys(currentCart)
      .map((cartKey) => {
        const { itemId, flavor } = parseCartKey(cartKey)
        const product = products.find((item) => item._id === itemId)
        const quantity = currentCart[cartKey]

        if (quantity <= 0) return null

        return {
          name: product?.name || itemId,
          price: product?.offerPrice || 0,
          quantity: quantity,
          flavor: flavor || null,
          imageUrl: product?.image?.[0] || product?.image || '',
          id: product?._id || ''
        }
      })
      .filter(Boolean)

    if (cartItemsArray.length === 0) {
      return toast.error('Cart is empty')
    }

    const currentItemsCount = cartItemsArray.reduce((count, item) => count + item.quantity, 0)
    const itemsSummary = cartItemsArray
      .map(item => `• **${item.quantity}** × ${item.name}${item.flavor ? ` — ${item.flavor}` : ''}`)
      .join('\n')
    const currentSubtotal = cartItemsArray.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const currentTax = Math.floor(currentSubtotal * 0.02)
    const currentTotal = currentSubtotal + currentTax

    setLoading(true)

    try {
      const isBankTransfer = method === 'bank'
      const paymentLabel = isBankTransfer ? '🏦 Bank Transfer (Virement Bancaire)' : '💵 Cash on Delivery (COD)'

      const receiptExtension = (receipt?.name?.split('.').pop() || 'png')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'png'
      const receiptFileName = `virement-receipt.${receiptExtension}`

      // Embed r-ra2isi (Summary & Customer Info)
      const mainEmbed = {
        title: "🛒 NEW ORDER RECEIVED - Sassi Shop",
        description: `👤 **Customer:** ${selectedAddress.fullName}\n` +
                     `📞 **Phone:** ${selectedAddress.phoneNumber}\n` +
                     `🏠 **Address:** ${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state} (Pincode: ${selectedAddress.pincode})\n\n` +
                     `💳 **Payment:** ${paymentLabel}\n` +
                     (isBankTransfer
                       ? `🏦 **Bank:** ${BANK_NAME}\n` +
                         `👤 **Account Name:** ${BANK_ACCOUNT_NAME}\n` +
                         `🔢 **RIB:** ${BANK_RIB}\n` +
                         `🧾 **Receipt:** attached\n\n`
                       : '\n') +
                     `🛍️ **Items:**\n${itemsSummary}\n\n` +
                      `📊 **Summary:**\n` +
                     `• Items Count: ${currentItemsCount}\n` +
                      `• Variants: ${cartItemsArray.length}\n` +
                     `• Subtotal: ${currency}${currentSubtotal.toFixed(2)}\n` +
                     `• Tax (2%): ${currency}${currentTax.toFixed(2)}\n` +
                     `🔥 **Total: ${currency}${currentTotal.toFixed(2)}**`,
        color: isBankTransfer ? 3447003 : 3066993
      }

      if (isBankTransfer) {
        mainEmbed.image = { url: `attachment://${receiptFileName}` }
      }

      // Kol product kay-kon fih embed wa7d, w l-flavors dyalo kaykono f description.
      // Ma kaynch 7ta `url` f l-embed (Discord kaymḥi l-embeds li kaykrro nafs l-link).
      const productEmbeds = []
      for (const item of cartItemsArray) {
        let grouped = productEmbeds.find(group => group.id === item.id)
        if (!grouped) {
          grouped = {
            id: item.id,
            name: item.name,
            imageUrl: item.imageUrl,
            quantity: 0,
            subtotal: 0,
            flavors: []
          }
          productEmbeds.push(grouped)
        }
        grouped.quantity += item.quantity
        grouped.subtotal += item.price * item.quantity
        grouped.flavors.push({
          flavor: item.flavor,
          quantity: item.quantity,
          price: item.price
        })
      }

      const embeds = [
        mainEmbed,
        ...productEmbeds.map((item) => ({
          title: item.name,
          description: item.flavors.map((entry) =>
            `• **x ${entry.quantity}** ${entry.flavor || ''} — ${currency}${(entry.price * entry.quantity).toFixed(2)}`
          ).join('\n') + `\n\nTotal: **${item.quantity}** — ${currency}${item.subtotal.toFixed(2)}`,
          thumbnail: {
            url: item.imageUrl || ""
          },
          color: isBankTransfer ? 3447003 : 3066993
        }))
      ];

      if (isBankTransfer) {
        // Bank transfer: multipart/form-data bach tsawr l-virement ttl3 m3a l-notification
        const formData = new FormData()
        formData.append('payload_json', JSON.stringify({ embeds }))
        formData.append('files[0]', receipt, receiptFileName)

        const response = await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          body: formData
        })

        if (!response.ok) {
          throw new Error('Failed to send the order to Discord')
        }
      } else {
        const response = await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ embeds: embeds })
        })

        if (!response.ok) {
          throw new Error('Failed to send the order to Discord')
        }
      }

      localStorage.setItem('lastOrderTime', Date.now().toString())
      setCartItems({})
      toast.success(isBankTransfer ? 'Order sent! We will verify your transfer.' : 'Order placed successfully!')
      router.push('/order-placed')
    } catch (error) {
      console.error(error)
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full md:w-96 bg-gray-500/5 p-5">
      <h2 className="text-xl md:text-2xl font-medium text-gray-700">
        Order Summary
      </h2>
      <hr className="border-gray-500/30 my-5" />
      <div className="space-y-6">
        <div>
          <label className="text-base font-medium uppercase text-gray-600 block mb-2">
            Select Address
          </label>
          <div className="relative inline-block w-full text-sm border">
            <button
              className="peer w-full text-left px-4 pr-2 py-2 bg-white text-gray-700 focus:outline-none disabled:opacity-50"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              disabled={loading}
            >
              <span>
                {selectedAddress
                  ? `${selectedAddress.fullName}, ${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state}`
                  : "Select Address"}
              </span>
              <svg className={`w-5 h-5 inline float-right transition-transform duration-200 ${isDropdownOpen ? "rotate-0" : "-rotate-90"}`}
                xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#6B7280"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen && !loading && (
              <ul className="absolute w-full bg-white border shadow-md mt-1 z-10 py-1.5">
                {addresses.map((address) => (
                  <li
                    key={address._id}
                    className="px-4 py-2 hover:bg-gray-500/10 cursor-pointer"
                    onClick={() => handleAddressSelect(address)}
                  >
                    {address.fullName}, {address.area}, {address.city}, {address.state}
                  </li>
                ))}
                <li
                  onClick={() => router.push("/add-address")}
                  className="px-4 py-2 hover:bg-gray-500/10 cursor-pointer text-center"
                >
                  + Add New Address
                </li>
              </ul>
            )}
          </div>
        </div>

        <hr className="border-gray-500/30 my-5" />

        <div className="space-y-4">
          <div className="flex justify-between text-base font-medium">
            <p className="uppercase text-gray-600">Items {getCartCount()}</p>
            <p className="text-gray-800">{currency}{subtotal}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-600">Shipping Fee</p>
            <p className="font-medium text-gray-800">Free</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-600">Tax (2%)</p>
            <p className="font-medium text-gray-800">{currency}{tax}</p>
          </div>
          <div className="flex justify-between text-lg md:text-xl font-medium border-t pt-3">
            <p>Total</p>
            <p>{currency}{total}</p>
          </div>
        </div>
      </div>

      {!showPaymentOptions ? (
        <button
          onClick={handlePlaceOrderClick}
          disabled={loading}
          className="w-full bg-rose-600 text-white py-3 mt-5 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
        >
          Place Order
        </button>
      ) : (
        <div className="mt-5">
          {!paymentMethod && (
            <>
              <p className="text-sm font-medium text-gray-600 mb-3">Choose payment method</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => createOrder('cod')}
                  disabled={loading}
                  className="w-full bg-rose-600 text-white py-3 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Processing...' : 'COD'}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  disabled={loading}
                  className="w-full bg-rose-600 text-white py-3 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
                >
                  Virement bancaire
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPaymentOptions(false)}
                className="mt-3 w-full text-xs font-medium text-gray-500 transition hover:text-rose-600"
              >
                Cancel
              </button>
            </>
          )}

          {paymentMethod === 'bank' && (
            <div className="border border-gray-300 bg-white p-4">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <span className="text-sm text-gray-500">Amount to send</span>
                <span className="text-lg font-semibold text-gray-900">{currency}{total.toFixed(2)}</span>
              </div>

              <div className="mt-3 space-y-1.5 text-sm text-gray-700">
                <p><span className="text-gray-500">Bank:</span> {BANK_NAME}</p>
                <p><span className="text-gray-500">Account name:</span> {BANK_ACCOUNT_NAME}</p>
                <p className="break-all"><span className="text-gray-500">RIB:</span> {BANK_RIB}</p>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-500">
                Transfer the total amount to this RIB, then upload the transfer receipt below.
                Your order will be confirmed after we verify the payment.
              </p>

              <label htmlFor="transfer-receipt" className="mt-3 block cursor-pointer">
                <Image
                  src={receiptPreview || assets.upload_area}
                  alt="Upload transfer receipt"
                  width={320}
                  height={160}
                  unoptimized
                  className={`h-32 w-full ${receiptPreview && 'border border-dashed border-gray-300'}  object-contain`}
                />
                <input
                  id="transfer-receipt"
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptChange}
                  className="hidden"
                />
              </label>

              {receipt && (
                <p className="mt-2 truncate text-xs text-gray-500">{receipt.name}</p>
              )}

              <button
                type="button"
                onClick={() => createOrder('bank')}
                disabled={loading || !receipt}
                className="mt-4 w-full bg-rose-600 text-white py-3 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Sending...' : receipt ? 'Confirm Bank Transfer' : 'Upload receipt to continue'}
              </button>

              <button
                type="button"
                onClick={resetPayment}
                disabled={loading}
                className="mt-2 w-full text-xs font-medium text-gray-500 transition hover:text-rose-600 disabled:opacity-50"
              >
                ← Back to payment options
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderSummary;


//================================this is for gmail-----------------------


// import { useAppContext } from "@/context/AppContext";
// import React, { useState } from "react";
// import toast from "react-hot-toast";

// const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyV_OvwtntKdQy59Ro83vHQ5YGPs8ys-DMny3fODy5znuR_Mh5AlnHQzuht-e2dX59AUQ/exec'; // Bdlha b URL dyalk

// const OrderSummary = () => {
//   const { currency, router, getCartCount, getCartAmount, products, cartItems, setCartItems, addresses } = useAppContext()
//   const [selectedAddressId, setSelectedAddressId] = useState(null);
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const [loading, setLoading] = useState(false)

//   const selectedAddress = addresses.find((address) => address._id === selectedAddressId) || addresses[0] || null

//   const handleAddressSelect = (address) => {
//     setSelectedAddressId(address._id);
//     setIsDropdownOpen(false);
//   };

//   const createOrder = async () => {
//     if (!selectedAddress) {
//       return toast.error('Please select an address')
//     }

//     const cartItemsArray = Object.keys(cartItems)
//       .map((productId) => {
//         const product = products.find((item) => item._id === productId)
//         const quantity = cartItems[productId]

//         if (!product || quantity <= 0) return null

//         return {
//           name: product.name,
//           price: product.offerPrice,
//           quantity: quantity,
//           imageUrl: product.image?.[0] || product.image
//         }
//       })
//       .filter(Boolean)

//     if (cartItemsArray.length === 0) {
//       return toast.error('Cart is empty')
//     }

//     const subtotal = getCartAmount()
//     const tax = Math.floor(subtotal * 0.02)
//     const total = subtotal + tax

//     setLoading(true)

//     try {
//       await fetch(GOOGLE_SCRIPT_URL, {
//         method: "POST",
//         mode: "no-cors",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           subject: `New Order from ${selectedAddress.fullName} - Sassi Shop`,
//           customer: {
//             name: selectedAddress.fullName,
//             phone: selectedAddress.phoneNumber,
//             address: `${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state} (Pincode: ${selectedAddress.pincode})`
//           },
//           items: cartItemsArray,
//           totals: {
//             itemCount: getCartCount(),
//             subtotal: subtotal.toFixed(2),
//             tax: tax.toFixed(2),
//             total: total.toFixed(2)
//           }
//         }),
//       });

//       setCartItems({})
//       toast.success('Order sent successfully to your Gmail')
//       router.push('/order-placed')
//     } catch (error) {
//       console.error(error)
//       toast.error('Something went wrong')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="w-full md:w-96 bg-gray-500/5 p-5">
//       <h2 className="text-xl md:text-2xl font-medium text-gray-700">
//         Order Summary
//       </h2>
//       <hr className="border-gray-500/30 my-5" />
//       <div className="space-y-6">
//         <div>
//           <label className="text-base font-medium uppercase text-gray-600 block mb-2">
//             Select Address
//           </label>
//           <div className="relative inline-block w-full text-sm border">
//             <button
//               className="peer w-full text-left px-4 pr-2 py-2 bg-white text-gray-700 focus:outline-none disabled:opacity-50"
//               onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//               disabled={loading}
//             >
//               <span>
//                 {selectedAddress
//                   ? `${selectedAddress.fullName}, ${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state}`
//                   : "Select Address"}
//               </span>
//               <svg className={`w-5 h-5 inline float-right transition-transform duration-200 ${isDropdownOpen ? "rotate-0" : "-rotate-90"}`}
//                 xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#6B7280"
//               >
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
//               </svg>
//             </button>

//             {isDropdownOpen && !loading && (
//               <ul className="absolute w-full bg-white border shadow-md mt-1 z-10 py-1.5">
//                 {addresses.map((address) => (
//                   <li
//                     key={address._id}
//                     className="px-4 py-2 hover:bg-gray-500/10 cursor-pointer"
//                     onClick={() => handleAddressSelect(address)}
//                   >
//                     {address.fullName}, {address.area}, {address.city}, {address.state}
//                   </li>
//                 ))}
//                 <li
//                   onClick={() => router.push("/add-address")}
//                   className="px-4 py-2 hover:bg-gray-500/10 cursor-pointer text-center"
//                 >
//                   + Add New Address
//                 </li>
//               </ul>
//             )}
//           </div>
//         </div>

//         <hr className="border-gray-500/30 my-5" />

//         <div className="space-y-4">
//           <div className="flex justify-between text-base font-medium">
//             <p className="uppercase text-gray-600">Items {getCartCount()}</p>
//             <p className="text-gray-800">{currency}{getCartAmount()}</p>
//           </div>
//           <div className="flex justify-between">
//             <p className="text-gray-600">Shipping Fee</p>
//             <p className="font-medium text-gray-800">Free</p>
//           </div>
//           <div className="flex justify-between">
//             <p className="text-gray-600">Tax (2%)</p>
//             <p className="font-medium text-gray-800">{currency}{Math.floor(getCartAmount() * 0.02)}</p>
//           </div>
//           <div className="flex justify-between text-lg md:text-xl font-medium border-t pt-3">
//             <p>Total</p>
//             <p>{currency}{getCartAmount() + Math.floor(getCartAmount() * 0.02)}</p>
//           </div>
//         </div>
//       </div>

//       <button 
//         onClick={createOrder} 
//         disabled={loading}
//         className="w-full bg-rose-600 text-white py-3 mt-5 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
//       >
//         {loading ? (
//           <span className="flex items-center justify-center gap-2">
//             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//             </svg>
//             Processing Order...
//           </span>
//         ) : (
//           'Place Order'
//         )}
//       </button>
//     </div>
//   );
// };

// export default OrderSummary;