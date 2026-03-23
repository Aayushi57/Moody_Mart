import apiClient from '../lib/apiClient'

export async function getProfile() {
  const { data } = await apiClient.get('/profile')
  return data
}

export async function updateProfile(payload) {
  const { data } = await apiClient.patch('/profile', payload)
  return data
}

export async function updatePreferences(payload) {
  const { data } = await apiClient.patch('/profile/preferences', payload)
  return data
}
