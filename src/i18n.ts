import i18n from 'i18next'
import translationEN from '@/locales/en/translation.json'
import translationVI from '@/locales/vi/translation.json'
import { initReactI18next } from 'react-i18next'
import { langOf } from '@/helpers/seo'

// The address decides the language (`/en/...` = English). The build switches it with changeLanguage.
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: translationEN },
    vi: { translation: translationVI }
  },
  lng: typeof window === 'undefined' ? 'vi' : langOf(window.location.pathname),
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false // React already escapes
  }
})

// 404.html serves both languages, so <html lang> is corrected here.
if (typeof document !== 'undefined') document.documentElement.lang = i18n.language

export default i18n
