import Vue from 'vue'
import assert from 'assert'
import { DEFAULT_LOCALE, i18n, messages, setLocale } from '@/i18n.js'

describe('Frontend localization', () => {
  afterEach(() => setLocale('de'))

  it('uses German as the default and invalid-locale fallback', () => {
    assert.strictEqual(DEFAULT_LOCALE, 'de')
    assert.strictEqual(i18n.fallbackLocale, 'de')
    assert.strictEqual(setLocale('fr'), 'de')
    assert.strictEqual(i18n.locale, 'de')
  })

  it('keeps all catalogs in key parity', () => {
    assert.deepStrictEqual(Object.keys(messages.en).sort(), Object.keys(messages.it).sort())
    assert.deepStrictEqual(Object.keys(messages.de).sort(), Object.keys(messages.it).sort())
  })

  it('renders and switches representative start-screen copy', () => {
    setLocale('it')
    const vm = new Vue({
      i18n,
      computed: { subtitle () { return this.$t('subtitle') } }
    })
    assert(vm.subtitle.indexOf('Simulatore collaborativo') !== -1)
    setLocale('en')
    assert.strictEqual(vm.subtitle, 'Collaborative space disaster simulator')
    setLocale('de')
    assert.strictEqual(vm.subtitle, 'Kooperativer Weltraum-Katastrophensimulator')
    vm.$destroy()
  })
})
