import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getStoreSettings } from '../services/storeService'

const defaultSettings = {
  storeName: 'Moody Mart',
  tagline: 'AI-Powered Mood Shopping',
  supportEmail: 'support@moodymart.com',
  supportPhone: '+91 98765 43210',
  currency: 'INR',
  language: 'English',
  logoUrl: '',
}

function getLocaleForCurrency(currency = 'INR') {
  const locales = {
    INR: 'en-IN',
    USD: 'en-US',
    EUR: 'en-IE',
    GBP: 'en-GB',
  }

  return locales[currency] || 'en-IN'
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)

  const refreshSettings = async () => {
    const nextSettings = await getStoreSettings()
    const mergedSettings = { ...defaultSettings, ...(nextSettings || {}) }
    setSettings(mergedSettings)
    setLoading(false)
    return mergedSettings
  }

  useEffect(() => {
    refreshSettings().catch(() => {
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    document.title = `${settings.storeName} | ${settings.tagline}`
  }, [settings.storeName, settings.tagline])

  const value = useMemo(
    () => ({
      settings,
      loading,
      refreshSettings,
      formatCurrency(amount, options = {}) {
        return new Intl.NumberFormat(getLocaleForCurrency(settings.currency), {
          style: 'currency',
          currency: settings.currency || 'INR',
          minimumFractionDigits: options.minimumFractionDigits ?? 0,
          maximumFractionDigits: options.maximumFractionDigits ?? 0,
          notation: options.compact ? 'compact' : 'standard',
        }).format(Number(amount || 0))
      },
    }),
    [loading, settings],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within StoreProvider')
  return context
}
