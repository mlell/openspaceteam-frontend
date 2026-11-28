import Vue from 'vue'
import assert from 'assert'
import App from '@/App.vue'
import WelcomeText from '@/components/objects/WelcomeText.vue'
import { i18n, messages, getLocale, setLocale } from '@/i18n.js'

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

describe('Frontend localization review regressions', () => {
  afterEach(() => setLocale('it'))

  it('ignores invalid persisted locales and storage getter failures', () => {
    withStorage({ getItem: () => 'fr' }, () => assert.strictEqual(getLocale(), 'it'))
    withStorage(null, () => assert.strictEqual(getLocale(), 'it'))
    const throwing = Object.defineProperty({}, 'getItem', { value: () => { throw new Error('denied') } })
    withStorage(throwing, () => assert.strictEqual(getLocale(), 'it'))
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => { throw new Error('denied') } })
    try {
      assert.strictEqual(getLocale(), 'it')
    } finally {
      delete window.localStorage
    }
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
    })
  })

  it('renders the App language selector and changes locale through its interaction', () => {
    assert.strictEqual(typeof App.render, 'function')
    const vm = new Vue({ i18n, data: () => ({ loading: false }), methods: App.methods, render: App.render })
    assert(vm._render().children.some(child => child.tag === 'label' && child.data && child.data.attrs && child.data.attrs.id === 'language-selector'))
    vm.changeLocale('en')
    assert.strictEqual(i18n.locale, 'en')
  })

  it('updates WelcomeText messages when the active locale changes', () => {
    const vm = new Vue({ i18n, computed: WelcomeText.computed, data: WelcomeText.data })
    assert.strictEqual(typeof WelcomeText.computed.welcomeText, 'function')
    assert(vm.welcomeText[0].indexOf('SITUAZIONE CRITICA') !== -1)
    setLocale('en')
    assert(vm.welcomeText[0].indexOf('CRITICAL SITUATION') !== -1)
  })
})
