import { createContext, useContext, useEffect, useState } from 'react'
import {
  addCartItem,
  applyCoupon,
  fetchCart,
  fetchWishlist,
  removeCartItem,
  removeCoupon,
  toggleWishlist as toggleWishlistApi,
  updateCartItem,
} from '../services/cartService'
import { useAuth } from './AuthContext'

const CartContext = createContext()

const emptyCart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discount: 0,
  deliveryFee: 0,
  total: 0,
  coupon: null,
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(emptyCart)
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)

  const refreshCart = async () => {
    const nextCart = await fetchCart()
    setCart(nextCart)
    return nextCart
  }

  const refreshWishlist = async () => {
    const nextWishlist = await fetchWishlist()
    setWishlist(nextWishlist)
    return nextWishlist
  }

  useEffect(() => {
    let active = true

    async function hydrate() {
      setLoading(true)
      try {
        const [nextCart, nextWishlist] = await Promise.all([fetchCart(), fetchWishlist()])
        if (!active) return
        setCart(nextCart)
        setWishlist(nextWishlist)
      } finally {
        if (active) setLoading(false)
      }
    }

    hydrate().catch(() => {
      if (active) {
        setCart(emptyCart)
        setWishlist([])
        setLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [user?.id])

  const addToCart = async (product, quantity = 1) => {
    const updatedCart = await addCartItem(product.id, quantity)
    setCart(updatedCart)
    return updatedCart
  }

  const removeFromCart = async (itemId) => {
    const updatedCart = await removeCartItem(itemId)
    setCart(updatedCart)
    return updatedCart
  }

  const updateQuantity = async (itemId, quantity) => {
    const updatedCart = await updateCartItem(itemId, quantity)
    setCart(updatedCart)
    return updatedCart
  }

  const clearCart = async () => {
    const currentItems = [...cart.items]
    for (const item of currentItems) {
      // Keep this sequential so the server-side cart state stays easy to follow.
      // eslint-disable-next-line no-await-in-loop
      await removeFromCart(item.id)
    }
  }

  const toggleWishlist = async (product) => {
    const response = await toggleWishlistApi(product.id)
    setWishlist(response.wishlist)
    return response.action
  }

  const applyCartCoupon = async (code) => {
    const updatedCart = await applyCoupon(code)
    setCart(updatedCart)
    return updatedCart
  }

  const removeCartCoupon = async () => {
    const updatedCart = await removeCoupon()
    setCart(updatedCart)
    return updatedCart
  }

  const isInWishlist = (productId) => wishlist.some((product) => product.id === productId)

  return (
    <CartContext.Provider
      value={{
        loading,
        cart,
        cartItems: cart.items,
        cartCount: cart.itemCount,
        cartTotal: cart.subtotal,
        cartDiscount: cart.discount,
        deliveryFee: cart.deliveryFee,
        finalTotal: cart.total,
        couponCode: cart.coupon,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
        applyCoupon: applyCartCoupon,
        removeCoupon: removeCartCoupon,
        wishlist,
        refreshWishlist,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
