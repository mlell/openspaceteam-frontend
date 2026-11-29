import Vue from 'vue'
import assert from 'assert'
import App from '@/App.vue'
import WelcomeText from '@/components/objects/WelcomeText.vue'
import { DEFAULT_LOCALE, i18n, messages, getLocale, setLocale } from '@/i18n.js'

function placeholders (value) {
  return (value.match(/\{[^}]+\}/g) || []).sort()
}

function withStorage (value, callback) {
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage')
  Object.defineProperty(window, 'localStorage', { configurable: true, get: () => value })
  try {
    return callback()
  } finally {
    if (original) Object.defineProperty(window, 'localStorage', original)
    else delete window.localStorage
  }
}

function hasGermanOption (node) {
  if (!node) return false
  if (node.tag === 'option' && node.data && node.data.attrs && node.data.attrs.value === 'de') return true
  return (node.children || []).some(hasGermanOption)
}

describe('Frontend localization review regressions', () => {
  afterEach(() => setLocale('de'))

  it('uses German when no valid persisted locale is available', () => {
    assert.strictEqual(DEFAULT_LOCALE, 'de')
    withStorage({ getItem: () => 'fr' }, () => assert.strictEqual(getLocale(), 'de'))
    withStorage(null, () => assert.strictEqual(getLocale(), 'de'))
    const throwing = Object.defineProperty({}, 'getItem', { value: () => { throw new Error('denied') } })
    withStorage(throwing, () => assert.strictEqual(getLocale(), 'de'))
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => { throw new Error('denied') } })
    try {
      assert.strictEqual(getLocale(), 'de')
    } finally {
      delete window.localStorage
    }
  })

  it('preserves explicit English and Italian stored preferences', () => {
    const locales = ['en', 'it']
    locales.forEach((locale) => {
      withStorage({ getItem: () => locale }, () => assert.strictEqual(getLocale(), locale))
    })
  })

  it('loads and persists the German locale', () => {
    const saved = []
    withStorage({ getItem: () => 'de', setItem: (...args) => saved.push(args) }, () => {
      assert.strictEqual(getLocale(), 'de')
      assert.strictEqual(setLocale('de'), 'de')
    })
    assert.deepStrictEqual(saved, [['openspaceteam-locale', 'de']])
  })

  it('keeps in-memory switching when storage writes fail', () => {
    withStorage({ setItem: () => { throw new Error('quota') } }, () => {
      assert.strictEqual(setLocale('en'), 'en')
      assert.strictEqual(i18n.locale, 'en')
    })
  })

  it('keeps interpolation placeholders identical between catalogs', () => {
    Object.keys(messages.it).forEach((key) => {
      assert.deepStrictEqual(placeholders(String(messages.it[key])), placeholders(String(messages.en[key])), key)
      assert.deepStrictEqual(placeholders(String(messages.it[key])), placeholders(String(messages.de[key])), key)
    })
  })

  it('renders the App language selector and changes locale through its interaction', () => {
    assert.strictEqual(typeof App.render, 'function')
    const vm = new Vue({ i18n, data: () => ({ loading: false }), methods: App.methods, render: App.render })
    const tree = vm._render()
    assert(tree.children.some(child => child.tag === 'label' && child.data && child.data.attrs && child.data.attrs.id === 'language-selector'))
    assert.strictEqual(hasGermanOption(tree), true)
    vm.changeLocale('de')
    assert.strictEqual(i18n.locale, 'de')
  })

  it('updates WelcomeText messages when the active locale changes', () => {
    setLocale('it')
    const vm = new Vue({ i18n, computed: WelcomeText.computed, data: WelcomeText.data })
    assert.strictEqual(typeof WelcomeText.computed.welcomeText, 'function')
    assert(vm.welcomeText[0].indexOf('SITUAZIONE CRITICA') !== -1)
    setLocale('en')
    assert(vm.welcomeText[0].indexOf('CRITICAL SITUATION') !== -1)
    setLocale('de')
    assert(vm.welcomeText[0].indexOf('KRITISCHE SITUATION') !== -1)
  })
})
