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
  afterEach(() => setLocale('it'))

  it('sends the selected locale when creating a public or private game', () => {
    const io = socketSpy()
    setLocale('en')
    const vm = { name: 'crew', pub: false, error: false, loading: false, $io: io }
    Host.methods.submit.call(vm)
    assert.deepStrictEqual(io.events, [{
      event: 'create_game',
      payload: { name: 'crew', public: false, locale: 'en' }
    }])
  })

  it('sends the selected UI locale when joining a game without changing game locale', () => {
    const io = socketSpy()
    setLocale('en')
    Join.methods.joinGame.call({ $io: io }, 'game-id')
    assert.deepStrictEqual(io.events, [{
      event: 'join_game',
      payload: { game_id: 'game-id', locale: 'en' }
    }])
  })
})
