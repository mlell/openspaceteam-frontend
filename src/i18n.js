import Vue from 'vue'
import VueI18n from 'vue-i18n'
import italian from './locales/it.json'
import english from './locales/en.json'
import german from './locales/de.json'

Vue.use(VueI18n)

export const DEFAULT_LOCALE = 'it'
export const SUPPORTED_LOCALES = ['it', 'en', 'de']
export const messages = { it: italian, en: english, de: german }

function storage () {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null
  } catch (error) {
    return null
  }
}

export function getLocale () {
  let saved = null
  try {
    const store = storage()
    saved = store && store.getItem('openspaceteam-locale')
  } catch (error) {
    saved = null
  }
  return SUPPORTED_LOCALES.indexOf(saved) !== -1 ? saved : DEFAULT_LOCALE
}

export const i18n = new VueI18n({
  locale: getLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages
})

export function setLocale (locale) {
  const next = SUPPORTED_LOCALES.indexOf(locale) !== -1 ? locale : DEFAULT_LOCALE
  i18n.locale = next
  try {
    const store = storage()
    if (store) store.setItem('openspaceteam-locale', next)
  } catch (error) {
    // Private browsing and exhausted quotas must not block an in-memory switch.
  }
  return next
}
