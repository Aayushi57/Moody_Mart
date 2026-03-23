import apiClient from '../lib/apiClient'

export async function fetchCart() {
  const { data } = await apiClient.get('/cart')
  return data.cart
}

export async function addCartItem(productId, quantity = 1) {
  const { data } = await apiClient.post('/cart/items', { productId, quantity })
  return data.cart
}

export async function updateCartItem(itemId, quantity) {
  const { data } = await apiClient.patch(`/cart/items/${itemId}`, { quantity })
  return data.cart
}

export async function removeCartItem(itemId) {
  const { data } = await apiClient.delete(`/cart/items/${itemId}`)
  return data.cart
}

export async function applyCoupon(code) {
  const { data } = await apiClient.post('/cart/coupon', { code })
  return data.cart
}

export async function removeCoupon() {
  const { data } = await apiClient.delete('/cart/coupon')
  return data.cart
}

export async function fetchWishlist() {
  const { data } = await apiClient.get('/cart/wishlist')
  return data.wishlist
}

export async function toggleWishlist(productId) {
  const { data } = await apiClient.post(`/cart/wishlist/${productId}`)
  return data
}
