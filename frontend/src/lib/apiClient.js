import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error?.response?.data?.code === 'ACCOUNT_BLOCKED') {
      window.dispatchEvent(
        new CustomEvent('moodymart:account-blocked', {
          detail: error.response.data,
        }),
      )
    }

    return Promise.reject(error)
  },
)

export default apiClient
