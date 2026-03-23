import apiClient from '../lib/apiClient'

export async function createOrder(payload) {
  const { data } = await apiClient.post('/orders', payload)
  return data.order
}

export async function getMyOrders() {
  const { data } = await apiClient.get('/orders')
  return data.orders
}

export async function getOrder(orderNumber) {
  const { data } = await apiClient.get(`/orders/${orderNumber}`)
  return data.order
}
