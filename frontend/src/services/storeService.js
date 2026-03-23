import apiClient from '../lib/apiClient'

export async function getStoreSettings() {
  const { data } = await apiClient.get('/store/settings')
  return data.settings
}

export async function getHomeData() {
  const { data } = await apiClient.get('/store/home')
  return data
}

export async function getCategories() {
  const { data } = await apiClient.get('/store/categories')
  return data.categories
}

export async function getMoods() {
  const { data } = await apiClient.get('/store/moods')
  return data.moods
}

export async function getProducts(params = {}) {
  const { data } = await apiClient.get('/store/products', { params })
  return data
}

export async function getProduct(id) {
  const { data } = await apiClient.get(`/store/products/${id}`)
  return data
}

export async function getProductReviews(id) {
  const { data } = await apiClient.get(`/store/products/${id}/reviews`)
  return data
}

export async function submitProductReview(id, payload) {
  const { data } = await apiClient.post(`/store/products/${id}/reviews`, payload)
  return data
}

export async function searchProducts(query) {
  const { data } = await apiClient.get('/store/search', {
    params: { q: query },
  })
  return data.products
}

export async function getMoodRecommendations(moodSlug) {
  const { data } = await apiClient.get(`/store/recommendations/mood/${moodSlug}`)
  return data
}
