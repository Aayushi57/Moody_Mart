import apiClient from '../lib/apiClient'

export async function getCurrentUser() {
  const { data } = await apiClient.get('/auth/me')
  return data.user
}

export async function login(payload) {
  const { data } = await apiClient.post('/auth/login', payload)
  return data
}

export async function signup(payload) {
  const { data } = await apiClient.post('/auth/signup', payload)
  return data
}

export async function verifyOTP(payload) {
  const { data } = await apiClient.post('/auth/verify-otp', payload)
  return data
}

export async function resendOTP(payload) {
  const { data } = await apiClient.post('/auth/resend-otp', payload)
  return data
}

export async function logout() {
  const { data } = await apiClient.post('/auth/logout')
  return data
}

export async function adminLogin(payload) {
  const { data } = await apiClient.post('/admin/auth/login', payload)
  return data
}

export async function socialLogin(payload) {
  const { data } = await apiClient.post('/auth/social', payload)
  return data
}
