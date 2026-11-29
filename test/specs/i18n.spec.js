import Vue from 'vue'
import assert from 'assert'
import { i18n, messages, setLocale } from '@/i18n.js'

describe('Frontend localization', () => {
  afterEach(() => setLocale('it'))

  it('keeps all catalogs in key parity', () => {
    assert.deepStrictEqual(Object.keys(messages.en).sort(), Object.keys(messages.it).sort())
    assert.deepStrictEqual(Object.keys(messages.de).sort(), Object.keys(messages.it).sort())
  })

  it('falls back to Italian for an invalid locale', () => {
    assert.strictEqual(setLocale('fr'), 'it')
    assert.strictEqual(i18n.locale, 'it')
  })

  it('renders and switches representative start-screen copy', () => {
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
