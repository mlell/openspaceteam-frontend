import assert from 'assert'
import Game from '@/components/scenes/Game.vue'
import { PRINTING_WELCOME, WAITING_PLAYERS, IN_GAME, OUTRO_ANIMATION, LEVEL_TRANSITION, DISCONNECTED, GAME_OVER } from '@/gameStatuses.js'
import { createBus, createComponentContext, installFakeTimers } from '../helpers.js'

describe('Game lifecycle and failure-state machine', () => {
  let timers

  afterEach(() => {
    if (timers) timers.restore()
    timers = null
  })

  it('moves through intro, grid, outro, and the delayed next-level wait', () => {
    timers = installFakeTimers()
    const bus = createBus()
    const emitted = []
    const context = createComponentContext(Game, {
      $bus: bus,
      $io: { emit: (event) => emitted.push(event) },
      playSound: () => {},
      stopSound: () => {}
    })
    Game.mounted.call(context)

    assert.strictEqual(context.status, PRINTING_WELCOME)
    context.introDone()
    assert.strictEqual(context.status, WAITING_PLAYERS)
    assert.deepStrictEqual(emitted, ['intro_done'])
    bus.$emit('#grid', [{ name: 'lever' }])
    assert.strictEqual(context.status, IN_GAME)
    bus.$emit('#next_level', { level: 1, text: 'Faster' })
    assert.strictEqual(context.status, OUTRO_ANIMATION)
    assert.strictEqual(context.levelInfo.level, 2)
    context.outroAnimationDone()
    assert.strictEqual(context.status, LEVEL_TRANSITION)
    timers.runDelay(5000)
    assert.strictEqual(context.status, WAITING_PLAYERS)
  })

  it('starts the threshold alarm and fades it only after health recovers', () => {
    const bus = createBus()
    const sounds = []
    const context = createComponentContext(Game, {
      $bus: bus,
      $io: { emit: () => {} },
      playSound: (...args) => sounds.push(['play'].concat(args)),
      stopSound: (...args) => sounds.push(['stop'].concat(args))
    })
    Game.mounted.call(context)

    bus.$emit('#health_info', { health: 17, death_limit: 10 })
    bus.$emit('#health_info', { health: 18, death_limit: 10 })
    assert.strictEqual(context.showAlarm, false)
    assert.deepStrictEqual(sounds, [
      ['play', 'sounds/alarm.mp3', true],
      ['stop', 'sounds/alarm.mp3', 1500]
    ])
  })

  it('characterizes disconnect and game-over failure states and sounds', () => {
    const bus = createBus()
    const sounds = []
    const context = createComponentContext(Game, {
      $bus: bus,
      $io: { emit: () => {} },
      playSound: (path) => sounds.push(['play', path]),
      stopSound: (path) => sounds.push(['stop', path])
    })
    Game.mounted.call(context)

    bus.$emit('#player_disconnected')
    assert.strictEqual(context.status, DISCONNECTED)
    bus.$emit('#game_over', { score: 275 })
    assert.strictEqual(context.status, GAME_OVER)
    assert.strictEqual(context.score, 275)
    assert.deepStrictEqual(sounds, [
      ['play', 'sounds/disconnected.mp3'],
      ['stop', 'sounds/alarm.mp3'],
      ['play', 'sounds/gameover.mp3']
    ])
  })
})
