import apiClient from '../lib/apiClient'

export async function createCheckoutSession(orderId) {
  const { data } = await apiClient.post('/payments/create-checkout-session', { orderId })
  return data // returns { id, url }
}
