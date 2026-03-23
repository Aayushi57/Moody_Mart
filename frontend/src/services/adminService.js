import apiClient from '../lib/apiClient'

export async function getDashboard() {
  const { data } = await apiClient.get('/admin/dashboard')
  return data
}

export async function getAdminProducts() {
  const { data } = await apiClient.get('/admin/products')
  return data.products
}

export async function createAdminCategory(payload) {
  const { data } = await apiClient.post('/admin/categories', payload)
  return data.category
}

export async function updateAdminCategory(categoryId, payload) {
  const { data } = await apiClient.patch(`/admin/categories/${categoryId}`, payload)
  return data.category
}

export async function deleteAdminCategory(categoryId) {
  const { data } = await apiClient.delete(`/admin/categories/${categoryId}`)
  return data
}

export async function createAdminProduct(payload) {
  const { data } = await apiClient.post('/admin/products', payload)
  return data.product
}

export async function updateAdminProduct(productId, payload) {
  const { data } = await apiClient.patch(`/admin/products/${productId}`, payload)
  return data.product
}

export async function deleteAdminProduct(productId) {
  const { data } = await apiClient.delete(`/admin/products/${productId}`)
  return data
}

export async function bulkUploadProducts(products) {
  const { data } = await apiClient.post('/admin/products/bulk', { products })
  return data
}

export async function getAdminOrders() {
  const { data } = await apiClient.get('/admin/orders')
  return data.orders
}

export async function updateAdminOrderStatus(orderNumber, status) {
  const { data } = await apiClient.patch(`/admin/orders/${orderNumber}/status`, { status })
  return data.order
}

export async function getAdminUsers() {
  const { data } = await apiClient.get('/admin/users')
  return data.users
}

export async function updateAdminUserStatus(userId, status) {
  const { data } = await apiClient.patch(`/admin/users/${userId}/status`, { status })
  return data.user
}

export async function getAdminSettings() {
  const { data } = await apiClient.get('/admin/settings')
  return data.settings
}

export async function updateAdminSettings(payload) {
  const { data } = await apiClient.put('/admin/settings', payload)
  return data.settings
}

export function exportSalesReport(params) {
  const query = new URLSearchParams(params).toString()
  const url = `${apiClient.defaults.baseURL}/admin/reports/export?${query}`
  
  // To handle credentials/cookies, we can either use window.open (if token is in cookie)
  // or fetch with blob. Since we use cookies, window.open/location.href works.
  window.open(url, '_blank')
}
