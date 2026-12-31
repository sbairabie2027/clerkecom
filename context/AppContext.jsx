'use client'
import { useAuth, useUser } from "@clerk/nextjs";
import axios from "axios";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useSyncExternalStore, useState } from "react";
import toast from "react-hot-toast";

const createLocalStorageStore = (key, fallbackValue, isValidValue) => {
    let snapshot = null
    const listeners = new Set()

    const getSnapshot = () => {
        if (typeof window === 'undefined') return fallbackValue
        if (snapshot !== null) return snapshot

        try {
            const storedValue = window.localStorage.getItem(key)
            const parsedValue = storedValue ? JSON.parse(storedValue) : fallbackValue
            snapshot = isValidValue(parsedValue) ? parsedValue : fallbackValue
        } catch (error) {
            console.error(`Failed to load ${key} from localStorage:`, error)
            snapshot = fallbackValue
        }

        return snapshot
    }

    const getServerSnapshot = () => fallbackValue

    const subscribe = (callback) => {
        listeners.add(callback)

        const handleStorageChange = (event) => {
            if (event.key === key) {
                snapshot = null
                callback()
            }
        }

        window.addEventListener('storage', handleStorageChange)

        return () => {
            listeners.delete(callback)
            window.removeEventListener('storage', handleStorageChange)
        }
    }

    const set = (valueOrUpdater) => {
        const currentValue = getSnapshot()
        const nextValue = typeof valueOrUpdater === 'function'
            ? valueOrUpdater(currentValue)
            : valueOrUpdater

        snapshot = nextValue

        try {
            window.localStorage.setItem(key, JSON.stringify(nextValue))
        } catch (error) {
            console.error(`Failed to save ${key} to localStorage:`, error)
        }

        listeners.forEach((listener) => listener())
    }

    return { getSnapshot, getServerSnapshot, subscribe, set }
}

const cartStore = createLocalStorageStore(
    'sassi-shop-cart-items',
    {},
    (value) => value && typeof value === 'object' && !Array.isArray(value)
)

// Cart dyal l-flavors: koll variant (product + flavor) kaykun fih wa7d l-entry
// b quantité dyalo. L-key kaykun `productId::flavor`, w l-produits bla flavor
// kayb9aw b key dyalhom wahdo (compatibility m3a l-cart l-qadim).
const cartFlavorsStore = createLocalStorageStore(
    'sassi-shop-cart-flavors',
    {},
    (value) => value && typeof value === 'object' && !Array.isArray(value)
)

const CART_KEY_SEPARATOR = '::'

export const getCartKey = (itemId, flavor) => flavor ? `${itemId}${CART_KEY_SEPARATOR}${flavor}` : itemId

// L-order kayqra l-cart men localStorage nafsah (source of truth), ma men l-cache
// dyal l-module w la men l-render dyal React (lli kaykun batche).
export const getCartItemsSnapshot = () => {
    if (typeof window === 'undefined') return {}
    try {
        const storedValue = window.localStorage.getItem('sassi-shop-cart-items')
        const parsedValue = storedValue ? JSON.parse(storedValue) : {}
        return parsedValue && typeof parsedValue === 'object' && !Array.isArray(parsedValue)
            ? parsedValue
            : {}
    } catch (error) {
        console.error('Failed to read cart from localStorage:', error)
        return cartStore.getSnapshot()
    }
}

export const parseCartKey = (cartKey) => {
    const separatorIndex = cartKey.indexOf(CART_KEY_SEPARATOR)
    if (separatorIndex === -1) return { itemId: cartKey, flavor: '' }
    return {
        itemId: cartKey.slice(0, separatorIndex),
        flavor: cartKey.slice(separatorIndex + CART_KEY_SEPARATOR.length)
    }
}

// L-cart l-qadim kan kaykhzen flavor wa7ed f store mstaqel. Nkamlouh
// l format l-jdid 7it ma nbghawch nkhsrou l-items li kaynin deja.
const migrateLegacyCart = () => {
    const legacyFlavors = cartFlavorsStore.getSnapshot()
    const currentCart = getCartItemsSnapshot()
    const hasLegacyCart = Object.keys(currentCart).some((itemId) => legacyFlavors[itemId])
    if (!hasLegacyCart) return

    cartStore.set((currentCart) => {
        const migratedCart = {}
        for (const [itemId, quantity] of Object.entries(currentCart)) {
            const flavor = legacyFlavors[itemId] || ''
            const cartKey = getCartKey(itemId, flavor)
            migratedCart[cartKey] = (migratedCart[cartKey] || 0) + quantity
        }
        return migratedCart
    })

    cartFlavorsStore.set({})
}

const addressStore = createLocalStorageStore(
    'sassi-shop-addresses',
    [],
    (value) => Array.isArray(value)
)

export const AppContext = createContext();

export const useAppContext = () => {
    return useContext(AppContext)
}

export const AppContextProvider = (props) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY
    const router = useRouter()

    const { user } = useUser()

    const { getToken } = useAuth()

    const [loading, setLoading] = useState(true);

    const [products, setProducts] = useState([])
    const isSeller = user?.publicMetadata?.role === 'seller'
    const cartItems = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot)
    const setCartItems = cartStore.set
    const addresses = useSyncExternalStore(addressStore.subscribe, addressStore.getSnapshot, addressStore.getServerSnapshot)

    const addAddress = (address) => {
        const newAddress = {
            ...address,
            _id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        }

        addressStore.set((currentAddresses) => [...currentAddresses, newAddress])

        return newAddress
    }

    const fetchProductData = async () => {
    try {
        setLoading(true); 

        const { data } = await axios.get('/api/product/list');

        if (data.success) {
            setProducts(data.products);
        } else {
            toast.error(data.message);
        }

    } catch (error) {
        toast.error(error.message);

    } finally {
        setLoading(false); 
    }
};


    const addToCart = (itemId, flavor) => {

        const product = products.find(p => p._id === itemId)
        if (product && product.stock === false) {
            toast.error('Product is out of stock')
            return
        }

        const cartKey = getCartKey(itemId, flavor)
        let addedQuantity = 0

        cartStore.set((currentCart) => {
            const nextCart = { ...currentCart }
            addedQuantity = (nextCart[cartKey] || 0) + 1
            nextCart[cartKey] = addedQuantity
            return nextCart
        })
        toast.success(`Item added to cart ${addedQuantity} Items`)
    }

    const decreaseQuantity = (itemId, flavor) => {

        let nextQuantity = 0

        cartStore.set((currentCart) => {
            const nextCart = { ...currentCart }
            const cartKey = flavor
                ? getCartKey(itemId, flavor)
                : (nextCart[itemId] !== undefined
                    ? itemId
                    : Object.keys(nextCart).find(key => key.startsWith(`${itemId}${CART_KEY_SEPARATOR}`)) || itemId)

            nextQuantity = (nextCart[cartKey] || 0) - 1
            if (nextQuantity <= 0) {
                delete nextCart[cartKey]
            } else {
                nextCart[cartKey] = nextQuantity
            }
            return nextCart
        })

        if (nextQuantity > 0) {
            toast.success(`Cart Updated ${nextQuantity} Items`)
        } else {
            toast.error('Cart Empty')
        }
    }

    const updateCartQuantity = (cartKey, quantity) => {

        cartStore.set((currentCart) => {
            const nextCart = { ...currentCart }
            if (quantity <= 0) {
                delete nextCart[cartKey];
            } else {
                nextCart[cartKey] = quantity;
            }
            return nextCart
        })
        toast.success('Cart Updated')
    }

    // L-render kaykhass yqra men cartItems (useSyncExternalStore) bash l-hydration
    // kaykun m3a l-server snapshot. L-store directly kaytmsta3mel ghir f l-events.
    const getCartCount = () => {
        let totalCount = 0;
        for (const cartKey in cartItems) {
            if (cartItems[cartKey] > 0) {
                totalCount += cartItems[cartKey];
            }
        }
        return totalCount;
    }

    const getCartAmount = () => {
  let total = 0;

  for (const cartKey in cartItems) {
    const { itemId } = parseCartKey(cartKey)
    const product = products.find(p => p._id === itemId);

    if (!product) continue;

    total += product.offerPrice * cartItems[cartKey];
  }

  return total;
};


    useEffect(() => {
        migrateLegacyCart()
    }, [])

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchProductData()
    }, [])

    const value = {
        user, getToken,
        currency, router,
        isSeller,
        addresses, addAddress,
        products, fetchProductData,
        cartItems, setCartItems,
        decreaseQuantity,loading,
        addToCart, updateCartQuantity,
        getCartCount, getCartAmount
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}