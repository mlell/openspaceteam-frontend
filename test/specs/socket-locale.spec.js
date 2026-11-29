import assert from 'assert'
import Host from '@/components/scenes/Host.vue'
import Join from '@/components/scenes/Join.vue'
import { setLocale } from '@/i18n.js'

function socketSpy () {
  return {
    events: [],
    emit (event, payload) {
      this.events.push({ event, payload })
    }
  }
}

describe('Socket locale payloads', () => {
  afterEach(() => setLocale('de'))
  const locales = ['it', 'en', 'de']

  locales.forEach((locale) => {
    it('sends the selected locale when creating a game (' + locale + ')', () => {
      const io = socketSpy()
      setLocale(locale)
      const vm = { name: 'crew', pub: false, error: false, loading: false, $io: io }
      Host.methods.submit.call(vm)
      assert.deepStrictEqual(io.events, [{
        event: 'create_game',
        payload: { name: 'crew', public: false, locale }
      }])
    })
  })

  locales.forEach((locale) => {
    it('sends the selected UI locale when joining a game (' + locale + ')', () => {
      const io = socketSpy()
      setLocale(locale)
      Join.methods.joinGame.call({ $io: io }, 'game-id')
      assert.deepStrictEqual(io.events, [{
        event: 'join_game',
        payload: { game_id: 'game-id', locale }
      }])
    })
  })
})
