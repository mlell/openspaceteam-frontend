import assert from 'assert'
import Lobby from '@/components/scenes/Lobby.vue'
import { createBus, createComponentContext, installFakeTimers } from '../helpers.js'

describe('Lobby membership, readiness, settings, and start gate', () => {
  let timers

  afterEach(() => {
    if (timers) timers.restore()
    timers = null
  })

  it('updates membership settings and sounds once when a changed group becomes ready', () => {
    const bus = createBus()
    const sounds = []
    const context = createComponentContext(Lobby, {
      slots: [{ uid: 1, ready: true, host: true }, { uid: 2, ready: false, host: false }],
      $bus: bus,
      playSound: (path) => sounds.push(path),
      stopBgm: () => {},
      $router: { push: () => {} }
    })
    Lobby.mounted.call(context)
    const readySlots = [{ uid: 1, ready: true, host: true }, { uid: 2, ready: true, host: false }]
    bus.$emit('#game_info', { slots: readySlots, max_players: 2, public: false })
    bus.$emit('#game_info', { slots: readySlots, max_players: 2, public: false })

    assert.strictEqual(context.settings.size, 2)
    assert.strictEqual(context.settings.public, false)
    assert.deepStrictEqual(sounds, ['sounds/all_ready.mp3'])
  })

  it('derives local membership and requires two occupied ready slots to start', () => {
    const context = createComponentContext(Lobby, {
      slots: [{ uid: 7, ready: true, host: true }, null],
      $store: { getters: { uid: 7 } }
    })
    assert.strictEqual(context.imHost(), true)
    assert.strictEqual(context.imReady(), true)
    assert.strictEqual(context.gameCanStart(), false)
    context.slots = [{ uid: 7, ready: true, host: true }, { uid: 8, ready: true, host: false }, null]
    assert.strictEqual(context.gameCanStart(), true)
  })

  it('emits bounded setting/start actions and delays routing during the intro gate', () => {
    timers = installFakeTimers()
    const bus = createBus()
    const emitted = []
    const routes = []
    const context = createComponentContext(Lobby, {
      $bus: bus,
      $io: { emit: (...args) => emitted.push(args) },
      $router: { push: (route) => routes.push(route) },
      playSound: () => {},
      stopBgm: () => {}
    })
    Lobby.mounted.call(context)
    context.changeLobbySize(-1)
    context.changeGameType()
    context.startGame()
    bus.$emit('#game_started')
    context.toggleReady()
    assert.deepStrictEqual(emitted, [
      ['change_game_settings', { size: 3 }],
      ['change_game_settings', { public: false }],
      ['start_game']
    ])
    assert.deepStrictEqual(routes, [])
    timers.runDelay(2200)
    assert.deepStrictEqual(routes, ['/game'])
  })
})
