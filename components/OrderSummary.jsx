import { useAppContext, parseCartKey, getCartItemsSnapshot } from "@/context/AppContext";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { assets } from "@/assets/assets";

const DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/1588292140843147314/znFnHrV_GHSPmUThHEP65FlFy62vrqc6jobfMmdiCEXt1_rOZB1p2T0wkDpVsyHO1_a9'
// Remplacez ces valeurs par les informations bancaires réelles de RS Wolf Nutrition
const BANK_NAME = 'Attijariwafa Bank';
const BANK_ACCOUNT_NAME = 'RS Wolf Nutrition';
const BANK_RIB = '007 780 0000000000000000 00';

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
      return toast.error('Veuillez sélectionner une adresse')
    }

    if (getCartCount() === 0) {
      return toast.error('Votre panier est vide')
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
      return toast.error('Veuillez importer un fichier image')
    }

    if (file.size > 8 * 1024 * 1024) {
      event.target.value = ''
      return toast.error('La photo du reçu doit faire moins de 8 Mo')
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
      return toast.error('Veuillez sélectionner une adresse')
    }

    if (method === 'bank' && !receipt) {
      return toast.error('Veuillez importer le reçu de virement')
    }

    // Anti-doublon de 1 seconde (1000 ms) pour éviter les doubles clics accidentels
    const lastOrderTime = localStorage.getItem('lastOrderTime')
    const currentTime = Date.now()
    if (lastOrderTime && currentTime - parseInt(lastOrderTime) < 1000) {
      return toast.error("Veuillez patienter un instant avant de passer une autre commande")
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
      return toast.error('Votre panier est vide')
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
      const paymentLabel = isBankTransfer ? '🏦 Virement bancaire' : '💵 Paiement à la livraison (COD)'

      const receiptExtension = (receipt?.name?.split('.').pop() || 'png')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'png'
      const receiptFileName = `recu-virement.${receiptExtension}`

      // Embed principal (récapitulatif & infos client)
      const mainEmbed = {
        title: "🛒 NOUVELLE COMMANDE - RS Wolf Nutrition",
        description: `👤 **Client :** ${selectedAddress.fullName}\n` +
                     `📞 **Téléphone :** ${selectedAddress.phoneNumber}\n` +
                     `🏠 **Adresse :** ${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state} (Code postal : ${selectedAddress.pincode})\n\n` +
                     `💳 **Paiement :** ${paymentLabel}\n` +
                     (isBankTransfer
                       ? `🏦 **Banque :** ${BANK_NAME}\n` +
                         `👤 **Titulaire :** ${BANK_ACCOUNT_NAME}\n` +
                         `🔢 **RIB :** ${BANK_RIB}\n` +
                         `🧾 **Reçu :** joint\n\n`
                       : '\n') +
                     `🛍️ **Articles :**\n${itemsSummary}\n\n` +
                     `📊 **Récapitulatif :**\n` +
                     `• Nombre d'articles : ${currentItemsCount}\n` +
                     `• Variantes : ${cartItemsArray.length}\n` +
                     `• Sous-total : ${currency}${currentSubtotal.toFixed(2)}\n` +
                     `• Taxes (2 %) : ${currency}${currentTax.toFixed(2)}\n` +
                     `🔥 **Total : ${currency}${currentTotal.toFixed(2)}**`,
        color: isBankTransfer ? 3447003 : 3066993
      }

      if (isBankTransfer) {
        mainEmbed.image = { url: `attachment://${receiptFileName}` }
      }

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
          ).join('\n') + `\n\nTotal : **${item.quantity}** — ${currency}${item.subtotal.toFixed(2)}`,
          thumbnail: {
            url: item.imageUrl || ""
          },
          color: isBankTransfer ? 3447003 : 3066993
        }))
      ];

      if (isBankTransfer) {
        const formData = new FormData()
        formData.append('payload_json', JSON.stringify({ embeds }))
        formData.append('files[0]', receipt, receiptFileName)

        const response = await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          body: formData
        })

        if (!response.ok) {
          throw new Error("Échec de l'envoi de la commande vers Discord")
        }
      } else {
        const response = await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ embeds: embeds })
        })

        if (!response.ok) {
          throw new Error("Échec de l'envoi de la commande vers Discord")
        }
      }

      localStorage.setItem('lastOrderTime', Date.now().toString())
      setCartItems({})
      toast.success(isBankTransfer ? 'Commande envoyée ! Nous vérifierons votre virement.' : 'Commande enregistrée avec succès !')
      router.push('/order-placed')
    } catch (error) {
      console.error(error)
      toast.error('Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full md:w-96 bg-gray-500/5 p-5">
      <h2 className="text-xl md:text-2xl font-medium text-gray-700">
        Récapitulatif de commande
      </h2>
      <hr className="border-gray-500/30 my-5" />
      <div className="space-y-6">
        <div>
          <label className="text-base font-medium uppercase text-gray-600 block mb-2">
            Choisir une adresse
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
                  : "Choisir une adresse"}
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
                  + Ajouter une adresse
                </li>
              </ul>
            )}
          </div>
        </div>

        <hr className="border-gray-500/30 my-5" />

        <div className="space-y-4">
          <div className="flex justify-between text-base font-medium">
            <p className="uppercase text-gray-600">Articles {getCartCount()}</p>
            <p className="text-gray-800">{currency}{subtotal}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-600">Livraison</p>
            <p className="font-medium text-gray-800">Gratuite</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-600">Taxes (2 %)</p>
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
          Commander
        </button>
      ) : (
        <div className="mt-5">
          {!paymentMethod && (
            <>
              <p className="text-sm font-medium text-gray-600 mb-3">Choisir un mode de paiement</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => createOrder('cod')}
                  disabled={loading}
                  className="w-full bg-rose-600 text-white py-3 hover:bg-rose-700 disabled:bg-rose-700 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Traitement...' : 'À la livraison'}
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
                Annuler
              </button>
            </>
          )}

          {paymentMethod === 'bank' && (
            <div className="border border-gray-300 bg-white p-4">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <span className="text-sm text-gray-500">Montant à envoyer</span>
                <span className="text-lg font-semibold text-gray-900">{currency}{total.toFixed(2)}</span>
              </div>

              <div className="mt-3 space-y-1.5 text-sm text-gray-700">
                <p><span className="text-gray-500">Banque :</span> {BANK_NAME}</p>
                <p><span className="text-gray-500">Titulaire :</span> {BANK_ACCOUNT_NAME}</p>
                <p className="break-all"><span className="text-gray-500">RIB :</span> {BANK_RIB}</p>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-500">
                Effectuez le virement du montant total vers ce RIB, puis importez le reçu ci-dessous.
                Votre commande sera confirmée après vérification du paiement.
              </p>

              <label htmlFor="transfer-receipt" className="mt-3 block cursor-pointer">
                <Image
                  src={receiptPreview || assets.upload_area}
                  alt="Importer le reçu de virement"
                  width={320}
                  height={160}
                  unoptimized
                  className={`h-32 w-full ${receiptPreview && 'border border-dashed border-gray-300'} object-contain`}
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
                {loading ? 'Envoi...' : receipt ? 'Confirmer le virement' : 'Importez le reçu pour continuer'}
              </button>

              <button
                type="button"
                onClick={resetPayment}
                disabled={loading}
                className="mt-2 w-full text-xs font-medium text-gray-500 transition hover:text-rose-600 disabled:opacity-50"
              >
                ← Retour aux modes de paiement
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderSummary;