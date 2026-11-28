import assert from 'assert'
import { createBus, createSocket } from '../helpers.js'

describe('Socket.IO-to-application bridge and session mutations', () => {
  let socket
  let bus
  let commits
  let routes
  let sounds

  beforeEach(() => {
    socket = createSocket()
    bus = createBus()
    commits = []
    routes = []
    sounds = []
    const Vue = function (options) {
      const instance = {
        $io: socket,
        $bus: bus,
        $store: Vue.prototype.$store,
        $router: { push: (route) => routes.push(route) },
        playSound: (path) => sounds.push(path)
      }
      options.mounted.call(instance)
      return instance
    }
    Vue.prototype = {
      $store: { commit: (...args) => commits.push(args) },
      $bus: bus
    }
    Vue.component = () => {}
    Vue.use = () => {}
    Vue.mixin = () => {}
    Vue.config = {}
    const loadMain = require('!!inject-loader!../babel-main-loader.js!../../src/main.js')
    loadMain({
      vue: Vue,
      'socket.io-client': () => socket,
      'socketio-wildcard': () => () => {},
      './router.js': {},
      './store.js': Vue.prototype.$store,
      './bus.js': bus,
      './App': {},
      './components/objects/PushButton.vue': {},
      'vue-awesome/components/Icon.vue': {},
      'vue-circle-slider': {}
    })
  })

  it('commits the welcomed uid before application events are bridged', () => {
    socket.trigger('welcome', { uid: 42 })
    assert.deepStrictEqual(commits, [['connected', 42]])
  })

  it('mutates session state and publishes a disconnect after connecting', () => {
    socket.trigger('connect')
    socket.trigger('disconnect')
    assert.deepStrictEqual(commits, [
      ['connectionFailed'],
      ['inGame', false]
    ])
    assert.deepStrictEqual(bus.emitted.map((entry) => entry[0]), ['#connect', '#connected', '#disconnect'])
  })

  it('joins a lobby and forwards non-error wildcard events only', () => {
    socket.trigger('connect')
    socket.trigger('game_join_success', { game_id: 'ABC' })
    socket.trigger('*', { data: ['grid', { controls: 3 }] })
    socket.trigger('*', { data: ['error_join', { reason: 'full' }] })
    assert.deepStrictEqual(commits, [['inGame', true]])
    assert.deepStrictEqual(routes, ['/lobby/ABC'])
    assert.deepStrictEqual(sounds, ['sounds/lobby_join.mp3'])
    assert.deepStrictEqual(bus.emitted.filter((entry) => entry[0] === '#grid'), [['#grid', { controls: 3 }]])
    assert.strictEqual(bus.emitted.some((entry) => entry[0] === '#error_join'), false)
  })
})
