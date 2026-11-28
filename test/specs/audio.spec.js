import assert from 'assert'
import AudioMixin from '@/audio.js'
import { installFakeTimers } from '../helpers.js'

describe('Audio singleton and fade semantics', () => {
  let originalAudio
  let created
  let context
  let timers

  beforeEach(() => {
    originalAudio = global.Audio
    created = []
    global.Audio = function (path) {
      const audio = {
        path,
        currentTime: 3,
        paused: true,
        volume: 1,
        listeners: {},
        addEventListener (event, handler) { this.listeners[event] = handler },
        play () { this.paused = false },
        pause () { this.paused = true }
      }
      created.push(audio)
      return audio
    }
    context = {}
    Object.keys(AudioMixin.methods).forEach((name) => {
      context[name] = AudioMixin.methods[name].bind(context)
    })
  })

  afterEach(() => {
    context.stopBgm()
    context.stopSound('sounds/loop.mp3')
    if (timers) timers.restore()
    global.Audio = originalAudio
  })

  it('keeps one background track until it is stopped and resets playback', () => {
    context.playBgm('/one.mp3')
    context.playBgm('/two.mp3')
    assert.strictEqual(created.length, 1)
    assert.strictEqual(context.isBgmPlaying(), true)
    context.stopBgm()
    assert.strictEqual(created[0].currentTime, 0)
    assert.strictEqual(created[0].paused, true)
  })

  it('deduplicates looping sounds case-insensitively and loops on ended', () => {
    context.playSound('sounds/Loop.mp3', true)
    context.playSound('SOUNDS/LOOP.MP3', true)
    assert.strictEqual(created.length, 1)
    created[0].currentTime = 8
    created[0].listeners.ended.call(created[0])
    assert.strictEqual(created[0].currentTime, 0)
    assert.strictEqual(created[0].paused, false)
  })

  it('fades in 100ms volume steps before stopping and unregistering the loop', () => {
    timers = installFakeTimers()
    context.playSound('sounds/loop.mp3', true)
    context.stopSound('sounds/loop.mp3', 200)
    timers.runDelay(100)
    assert.strictEqual(created[0].volume, 0.5)
    timers.runDelay(100)
    assert.strictEqual(created[0].paused, true)
    context.playSound('sounds/loop.mp3', true)
    assert.strictEqual(created.length, 2)
  })
})
